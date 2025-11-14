# Deployment Guide

This guide covers various deployment options for the Business Insights API.

## Table of Contents

- [Docker Deployment](#docker-deployment)
- [AWS Deployment](#aws-deployment)
- [Google Cloud Platform](#google-cloud-platform)
- [Azure Deployment](#azure-deployment)
- [Heroku Deployment](#heroku-deployment)
- [DigitalOcean Deployment](#digitalocean-deployment)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Monitoring & Health Checks](#monitoring--health-checks)

## Docker Deployment

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

### Quick Start

1. **Clone and configure**
   ```bash
   git clone <repository-url>
   cd business-insights
   cp .env.example .env
   # Edit .env with your settings
   ```

2. **Start services**
   ```bash
   docker compose up -d
   ```

3. **Verify deployment**
   ```bash
   curl http://localhost:3000/health
   ```

### Production Docker Deployment

For production, consider:

1. **Use Docker secrets for sensitive data**
   ```yaml
   secrets:
     db_password:
       external: true
   ```

2. **Set resource limits**
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '1'
         memory: 1G
   ```

3. **Use production-ready images**
   - Consider using specific version tags instead of `latest`
   - Use multi-stage builds (already implemented)

## AWS Deployment

### Option 1: AWS ECS/Fargate

1. **Build and push Docker image**
   ```bash
   # Authenticate to ECR
   aws ecr get-login-password --region us-east-1 | \
     docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
   
   # Build image
   docker build -t business-insights:latest .
   
   # Tag and push
   docker tag business-insights:latest \
     <account-id>.dkr.ecr.us-east-1.amazonaws.com/business-insights:latest
   docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/business-insights:latest
   ```

2. **Create ECS Task Definition**
   - Use the pushed image
   - Configure environment variables
   - Set up RDS for database

3. **Create ECS Service**
   - Configure load balancer
   - Set desired count
   - Configure auto-scaling

### Option 2: AWS Elastic Beanstalk

1. **Install EB CLI**
   ```bash
   pip install awsebcli
   ```

2. **Initialize EB**
   ```bash
   eb init -p docker business-insights
   ```

3. **Create environment**
   ```bash
   eb create production-env
   ```

4. **Deploy**
   ```bash
   eb deploy
   ```

### Option 3: AWS Lambda (Serverless)

For serverless deployment, you'll need to adapt the application:

1. **Use AWS SAM or Serverless Framework**
2. **Configure API Gateway**
3. **Use RDS Proxy for database connections**

## Google Cloud Platform

### Cloud Run

1. **Build and push to GCR**
   ```bash
   # Set project
   gcloud config set project YOUR_PROJECT_ID
   
   # Build and push
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/business-insights
   ```

2. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy business-insights \
     --image gcr.io/YOUR_PROJECT_ID/business-insights \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

3. **Configure Cloud SQL**
   - Create Cloud SQL instance
   - Connect from Cloud Run using Cloud SQL Proxy

### Google Kubernetes Engine (GKE)

1. **Build and push image** (same as Cloud Run)

2. **Create Kubernetes deployment**
   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: business-insights
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: business-insights
     template:
       metadata:
         labels:
           app: business-insights
       spec:
         containers:
         - name: app
           image: gcr.io/YOUR_PROJECT_ID/business-insights:latest
           env:
           - name: DB_MYSQL_HOST
             value: "YOUR_DB_HOST"
   ```

## Azure Deployment

### Azure Container Instances

1. **Build and push to ACR**
   ```bash
   az acr build --registry <registry-name> --image business-insights:latest .
   ```

2. **Create container instance**
   ```bash
   az container create \
     --resource-group myResourceGroup \
     --name business-insights \
     --image <registry-name>.azurecr.io/business-insights:latest \
     --dns-name-label business-insights \
     --ports 3000
   ```

### Azure App Service

1. **Create App Service**
   ```bash
   az webapp create \
     --resource-group myResourceGroup \
     --plan myAppServicePlan \
     --name business-insights \
     --deployment-container-image-name <registry-name>.azurecr.io/business-insights:latest
   ```

2. **Configure environment variables**
   ```bash
   az webapp config appsettings set \
     --resource-group myResourceGroup \
     --name business-insights \
     --settings DB_MYSQL_HOST="..." DB_MYSQL_PASSWORD="..."
   ```

## Heroku Deployment

1. **Install Heroku CLI**

2. **Login and create app**
   ```bash
   heroku login
   heroku create business-insights-api
   ```

3. **Set environment variables**
   ```bash
   heroku config:set DB_MYSQL_HOST=...
   heroku config:set DB_MYSQL_PASSWORD=...
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

5. **Add Heroku Postgres** (if using Heroku database)
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

## DigitalOcean Deployment

### App Platform

1. **Connect GitHub repository**
2. **Select Dockerfile as build method**
3. **Configure environment variables**
4. **Deploy**

### Droplets with Docker

1. **Create Droplet**
2. **Install Docker**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   ```

3. **Clone and deploy**
   ```bash
   git clone <repository-url>
   cd business-insights
   docker compose up -d
   ```

## Environment Variables

### Required Variables

```env
PORT=3000
NODE_ENV=production
DB_MYSQL_HOST=your-db-host
DB_MYSQL_PORT=3306
DB_MYSQL_USER=your-db-user
DB_MYSQL_PASSWORD=your-secure-password
DB_MYSQL_DATABASE=business_insights
```

### Optional Variables

```env
DB_MYSQL_CONNECTION_LIMIT=10
GRAYLOG_HOST=your-graylog-host
GRAYLOG_PORT=12201
logLevel=info
```

### Security Best Practices

1. **Never commit `.env` files**
2. **Use secrets management services**:
   - AWS Secrets Manager
   - Azure Key Vault
   - Google Secret Manager
   - HashiCorp Vault
3. **Rotate credentials regularly**
4. **Use different credentials for each environment**

## Database Setup

### MySQL Setup

1. **Create database**
   ```sql
   CREATE DATABASE business_insights;
   ```

2. **Create user**
   ```sql
   CREATE USER 'insights_user'@'%' IDENTIFIED BY 'secure_password';
   GRANT ALL PRIVILEGES ON business_insights.* TO 'insights_user'@'%';
   FLUSH PRIVILEGES;
   ```

3. **Run migrations** (if you have migration scripts)

### ClickHouse Setup

If using ClickHouse instead of MySQL:

1. **Install ClickHouse**
2. **Create database and tables**
3. **Update connection configuration**

## Monitoring & Health Checks

### Health Check Endpoints

- `GET /health` - Application health
- `GET /db-health` - Database connection health

### Monitoring Tools

1. **Application Performance Monitoring (APM)**
   - New Relic
   - Datadog
   - AppDynamics

2. **Logging**
   - Graylog (configured)
   - ELK Stack
   - CloudWatch Logs

3. **Metrics**
   - Prometheus + Grafana
   - CloudWatch Metrics
   - Datadog

### Setting Up Alerts

Configure alerts for:
- High error rates
- Slow response times
- Database connection failures
- High memory/CPU usage

## Scaling

### Horizontal Scaling

1. **Load Balancer**: Use ALB, NLB, or Cloud Load Balancer
2. **Multiple Instances**: Run multiple container instances
3. **Auto-scaling**: Configure based on CPU/memory/request metrics

### Vertical Scaling

1. **Increase container resources**
2. **Optimize database queries**
3. **Add caching layer** (Redis)

## Backup & Recovery

1. **Database Backups**
   - Automated daily backups
   - Point-in-time recovery
   - Test restore procedures

2. **Application Backups**
   - Version control (Git)
   - Container image registry
   - Configuration backups

## Security Checklist

- [ ] Use HTTPS/TLS
- [ ] Implement authentication/authorization
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Use parameterized queries (already implemented)
- [ ] Regular security updates
- [ ] Network security groups/firewalls
- [ ] Secrets management
- [ ] Regular security audits

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check network connectivity
   - Verify credentials
   - Check firewall rules

2. **High Memory Usage**
   - Review connection pool settings
   - Check for memory leaks
   - Optimize queries

3. **Slow Response Times**
   - Database query optimization
   - Add caching
   - Scale horizontally

### Logs

Check application logs:
```bash
# Docker
docker compose logs -f app

# Kubernetes
kubectl logs -f deployment/business-insights

# Cloud Run
gcloud run services logs read business-insights
```

## Support

For deployment issues, check:
- Application logs
- Database logs
- Container/system logs
- Health check endpoints

