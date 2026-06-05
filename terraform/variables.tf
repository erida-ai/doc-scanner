variable "gcp_project_id" {
  description = "GCP project ID"
  type        = string
  default     = "erida-tools"
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "europe-west1"
}

variable "gemini_api_key" {
  description = "Google Gemini API key (aistudio.google.com)"
  type        = string
  sensitive   = true
}
