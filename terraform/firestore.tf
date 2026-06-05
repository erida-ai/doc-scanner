resource "google_firestore_database" "default" {
  name                = "(default)"
  location_id         = var.region
  type                = "FIRESTORE_NATIVE"
  deletion_policy     = "DELETE"

  depends_on = [google_project_service.firestore]
}

resource "google_firestore_index" "documents_user_analyzed" {
  project    = var.gcp_project_id
  collection = "documents"
  database   = "(default)"

  fields {
    field_path = "user_id"
    order      = "ASCENDING"
  }

  fields {
    field_path = "analyzed_at"
    order      = "DESCENDING"
  }

  depends_on = [google_firestore_database.default]
}
