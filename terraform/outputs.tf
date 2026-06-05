output "backend_url" {
  description = "Cloud Run service URL"
  value       = google_cloud_run_v2_service.backend.uri
}

output "image_repo" {
  description = "Artifact Registry repository URL"
  value       = "${var.region}-docker.pkg.dev/${var.gcp_project_id}/${google_artifact_registry_repository.app.repository_id}"
}

output "mongodb_uri" {
  description = "MongoDB Atlas connection string"
  value       = local.mongodb_uri
  sensitive   = true
}
