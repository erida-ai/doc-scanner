resource "google_artifact_registry_repository" "app" {
  repository_id = "virtual-archive"
  format        = "DOCKER"
  location      = var.region
  description   = "Virtual Archive container images"

  depends_on = [google_project_service.artifactregistry]
}
