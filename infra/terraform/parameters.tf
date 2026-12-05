resource "aws_ssm_parameter" "database_url" {
  name        = "/cloudshop/dev/database_url"
  description = "Database connection URL for CloudShop backend"
  type        = "SecureString"

  value = var.database_url

  tags = {
    Project     = "CloudShop"
    Environment = "dev"
    ManagedBy   = "Terraform"
  }
}

resource "aws_ssm_parameter" "jwt_secret_key" {
  name        = "/cloudshop/dev/jwt_secret_key"
  description = "Secret key used by CloudShop backend to sign JWT access tokens"
  type        = "SecureString"

  value = var.jwt_secret_key

  tags = {
    Project     = "CloudShop"
    Environment = "dev"
    ManagedBy   = "Terraform"
  }
}