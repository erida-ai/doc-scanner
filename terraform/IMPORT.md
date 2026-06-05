# Import на съществуващи GCP ресурси

Artifact Registry и Cloud Run съществуват вече — импортирай ги преди `terraform apply`,
за да не се опита Terraform да ги създаде наново.

```bash
cd terraform

# Artifact Registry репото
terraform import google_artifact_registry_repository.app \
  projects/erida-tools/locations/europe-west1/repositories/virtual-archive

# Cloud Run сервиса
terraform import google_cloud_run_v2_service.backend \
  projects/erida-tools/locations/europe-west1/services/virtual-archive
```

> GCP APIs, Secret Manager, IAM и MongoDB Atlas ресурсите са нови — те не се импортират.
