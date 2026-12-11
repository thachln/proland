use std::{env, error::Error, fs, io, net::SocketAddr, path::Path, sync::Arc};

use axum::{
    extract::{DefaultBodyLimit, Path as AxumPath, State},
    http::StatusCode,
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokio::net::TcpListener;
use tower_http::services::ServeDir;

#[derive(Clone)]
struct AppState {
    properties: Arc<Vec<Property>>,
}

#[derive(Clone, Deserialize, Serialize)]
struct Property {
    id: String,
    title: String,
    #[serde(rename = "type")]
    property_type: String,
    status: String,
    #[serde(default)]
    is_sample: bool,
    price_vnd: Option<u64>,
    land_area_m2: Option<f64>,
    #[serde(default)]
    location: PropertyLocation,
    description: String,
    #[serde(default)]
    highlights: Vec<String>,
    land_details: Option<Value>,
    house_details: Option<Value>,
    legal_summary: Option<String>,
    #[serde(default)]
    images: Vec<PropertyImage>,
}

#[derive(Clone, Default, Deserialize, Serialize)]
struct PropertyLocation {
    #[serde(default)]
    public_label: String,
    map_url: Option<String>,
}

#[derive(Clone, Deserialize, Serialize)]
struct PropertyImage {
    src: String,
    alt: String,
    #[serde(default)]
    cover: bool,
}

impl Property {
    fn is_public(&self) -> bool {
        !self.is_sample && matches!(self.status.as_str(), "available" | "reserved" | "sold")
    }
}

#[derive(Deserialize)]
struct ContactRequest {
    name: Option<String>,
    contact_method: String,
    contact_value: String,
    message: String,
    consent: bool,
}

#[derive(Serialize)]
struct ApiMessage {
    message: &'static str,
}

fn load_properties(directory: &Path) -> Result<Vec<Property>, Box<dyn Error>> {
    let mut properties = Vec::new();

    for entry in fs::read_dir(directory)? {
        let path = entry?.path();
        if path.extension().and_then(|extension| extension.to_str()) != Some("json") {
            continue;
        }

        let contents = fs::read_to_string(&path)?;
        let property = serde_json::from_str(&contents).map_err(|error| {
            io::Error::new(
                io::ErrorKind::InvalidData,
                format!("Invalid property JSON at {}: {error}", path.display()),
            )
        })?;
        properties.push(property);
    }

    properties.sort_by(|left: &Property, right| left.id.cmp(&right.id));
    Ok(properties)
}

async fn list_properties(State(state): State<AppState>) -> Json<Vec<Property>> {
    Json(
        state
            .properties
            .iter()
            .filter(|property| property.is_public())
            .cloned()
            .collect(),
    )
}

async fn get_property(
    AxumPath(id): AxumPath<String>,
    State(state): State<AppState>,
) -> Result<Json<Property>, StatusCode> {
    state
        .properties
        .iter()
        .find(|property| property.id == id && property.is_public())
        .cloned()
        .map(Json)
        .ok_or(StatusCode::NOT_FOUND)
}

async fn submit_contact(Json(request): Json<ContactRequest>) -> impl IntoResponse {
    let has_required_fields = !request.contact_method.trim().is_empty()
        && !request.contact_value.trim().is_empty()
        && !request.message.trim().is_empty();
    let fields_within_limits = request.contact_method.len() <= 40
        && request.contact_value.len() <= 200
        && request.message.len() <= 2000
        && request.name.as_ref().map_or(true, |name| name.len() <= 100);

    if !has_required_fields || !fields_within_limits || !request.consent {
        return (
            StatusCode::BAD_REQUEST,
            Json(ApiMessage {
                message: "Vui lòng kiểm tra các trường bắt buộc và xác nhận đồng ý để ProLand liên lạc với bạn.",
            }),
        );
    }

    (
        StatusCode::SERVICE_UNAVAILABLE,
        Json(ApiMessage {
            message: "Biểu mẫu chưa được kết nối với cơ sở dữ liệu. Thông tin chưa được lưu; vui lòng không gửi dữ liệu thật.",
        }),
    )
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let port = env::var("PORT")
        .unwrap_or_else(|_| "3000".to_owned())
        .parse::<u16>()?;
    let _database_url = env::var("DATABASE_URL").ok();
    let properties = Arc::new(load_properties(Path::new("data/properties"))?);

    let state = AppState { properties };
    let app = Router::new()
        .route("/api/properties", get(list_properties))
        .route("/api/properties/{id}", get(get_property))
        .route("/api/contact", post(submit_contact))
        .layer(DefaultBodyLimit::max(16 * 1024))
        .fallback_service(ServeDir::new("public").append_index_html_on_directories(true))
        .with_state(state);

    let address = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = TcpListener::bind(address).await?;
    println!("ProLand is listening on http://{address}");
    axum::serve(listener, app).await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn property(status: &str, is_sample: bool) -> Property {
        Property {
            id: "test-property".to_owned(),
            title: "Test property".to_owned(),
            property_type: "land".to_owned(),
            status: status.to_owned(),
            is_sample,
            price_vnd: None,
            land_area_m2: None,
            location: PropertyLocation::default(),
            description: String::new(),
            highlights: Vec::new(),
            land_details: None,
            house_details: None,
            legal_summary: None,
            images: Vec::new(),
        }
    }

    #[test]
    fn hides_draft_properties() {
        assert!(!property("draft", false).is_public());
    }

    #[test]
    fn hides_sample_properties_even_when_available() {
        assert!(!property("available", true).is_public());
    }

    #[test]
    fn exposes_only_published_non_sample_properties() {
        assert!(property("available", false).is_public());
        assert!(property("reserved", false).is_public());
        assert!(property("sold", false).is_public());
        assert!(!property("unknown", false).is_public());
    }
}
