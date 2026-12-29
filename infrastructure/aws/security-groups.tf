# Application Load Balancer Security Group
resource "aws_security_group" "alb" {
  name        = "${var.project_name}-${var.environment}-alb-sg"
  description = "Allow HTTPS traffic from the internet"
  vpc_id      = aws_vpc.securecloud.id

  egress = []

  ingress {
    description = "HTTPS from internet"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-alb-sg"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Application Security Group
resource "aws_security_group" "application" {
  name        = "${var.project_name}-${var.environment}-app-sg"
  description = "Application tier security group"
  vpc_id      = aws_vpc.securecloud.id
  egress      = []

  tags = {
    Name        = "${var.project_name}-${var.environment}-app-sg"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Database Security Group
resource "aws_security_group" "database" {
  name        = "${var.project_name}-${var.environment}-database-sg"
  description = "Database tier security group"
  vpc_id      = aws_vpc.securecloud.id
  egress      = []
  tags = {
    Name        = "${var.project_name}-${var.environment}-database-sg"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Allow HTTPS traffic from internet to ALB
# Allow application traffic from ALB to application tier
resource "aws_vpc_security_group_ingress_rule" "app_from_alb" {
  security_group_id            = aws_security_group.application.id
  referenced_security_group_id = aws_security_group.alb.id
  description                  = "Application traffic from ALB"
  from_port                    = 3000
  to_port                      = 3000
  ip_protocol                  = "tcp"
}

# Allow ALB to forward traffic to application tier
resource "aws_vpc_security_group_egress_rule" "alb_to_app" {
  security_group_id            = aws_security_group.alb.id
  referenced_security_group_id = aws_security_group.application.id
  description                  = "Forward traffic to application tier"
  from_port                    = 3000
  to_port                      = 3000
  ip_protocol                  = "tcp"
}

# Allow MySQL traffic from application tier to database
resource "aws_vpc_security_group_ingress_rule" "mysql_from_app" {
  security_group_id            = aws_security_group.database.id
  referenced_security_group_id = aws_security_group.application.id
  description                  = "MySQL from application tier"
  from_port                    = 3306
  to_port                      = 3306
  ip_protocol                  = "tcp"
}

# Allow application tier to connect to MySQL database
resource "aws_vpc_security_group_egress_rule" "app_to_database" {
  security_group_id            = aws_security_group.application.id
  referenced_security_group_id = aws_security_group.database.id
  description                  = "MySQL traffic to database tier"
  from_port                    = 3306
  to_port                      = 3306
  ip_protocol                  = "tcp"
}

# Private VPC Endpoint Security Group
resource "aws_security_group" "vpc_endpoints" {
  name        = "${var.project_name}-${var.environment}-endpoints-sg"
  description = "HTTPS access to private AWS service endpoints"
  vpc_id      = aws_vpc.securecloud.id

  ingress {
    description     = "HTTPS from application tier"
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.application.id]
  }

  ingress {
    description = "HTTP redirect to HTTPS"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress = []

  tags = {
    Name        = "${var.project_name}-${var.environment}-endpoints-sg"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Application to private AWS service endpoints
resource "aws_vpc_security_group_egress_rule" "app_to_endpoints" {
  security_group_id            = aws_security_group.application.id
  referenced_security_group_id = aws_security_group.vpc_endpoints.id
  description                  = "HTTPS access to private AWS endpoints"
  from_port                    = 443
  to_port                      = 443
  ip_protocol                  = "tcp"
}