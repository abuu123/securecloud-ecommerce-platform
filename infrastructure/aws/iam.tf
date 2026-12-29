
# EC2 IAM Role
resource "aws_iam_role" "ec2_ssm" {
  name = "${var.project_name}-${var.environment}-ec2-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })

  tags = {
    Name        = "${var.project_name}-${var.environment}-ec2-role"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Allow EC2 to use AWS Systems Manager
resource "aws_iam_role_policy_attachment" "ec2_ssm" {
  role       = aws_iam_role.ec2_ssm.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# EC2 Instance Profile
resource "aws_iam_instance_profile" "securecloud" {
  name = "${var.project_name}-${var.environment}-instance-profile"
  role = aws_iam_role.ec2_ssm.name
}


# Application Database Secret
resource "aws_secretsmanager_secret" "application_database" {
  name        = "${var.project_name}/${var.environment}/application/database"
  description = "Application database credentials for SecureCloud"

  tags = {
    Name        = "${var.project_name}-${var.environment}-application-db-secret"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Allow EC2 to retrieve only the application database secret
resource "aws_iam_role_policy" "application_database_secret" {
  name = "${var.project_name}-${var.environment}-database-secret-access"
  role = aws_iam_role.ec2_ssm.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret"
        ]
        Resource = aws_secretsmanager_secret.application_database.arn
      }
    ]
  })
}
