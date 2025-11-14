# Business Insights API

A robust, production-ready REST API built with NestJS for analyzing business metrics including sales, orders, and customer reviews. This microservice provides comprehensive insights endpoints with support for multi-store, multi-branch operations.

## 🏗️ Architecture

```mermaid
graph TB
    Client[Client Applications] -->|HTTP/REST| API[NestJS API Gateway]
    API --> Sales[Sales Module]
    API --> Orders[Orders Module]
    API --> Reviews[Reviews Module]
    
    Sales --> SalesRepo[Sales Repository]
    Orders --> OrdersRepo[Orders Repository]
    Reviews --> ReviewsRepo[Reviews Repository]
    
    SalesRepo --> DB[(Database<br/>MySQL/ClickHouse)]
    OrdersRepo --> DB
    ReviewsRepo --> DB
    
    API --> Logger[Winston Logger]
    Logger --> Graylog[Graylog<br/>Optional]
    Logger --> Console[Console<br/>Development]
    
    API --> Trace[Trace ID Interceptor]
    Trace --> Logger
    
    style API fill:#e1f5ff
    style DB fill:#fff4e1
    style Logger fill:#f0f0f0
```

## ✨ Features

- **Sales Analytics**: Net sales, total sales, average ticket size, and top-performing branches
- **Order Analytics**: Total orders, customer counts, and most-selling items
- **Review Analytics**: Customer feedback metrics, ratings, and resolution tracking
- **Multi-Store Support**: Filter analytics by store and branch IDs
- **Flexible Time Periods**: Support for custom date ranges and multiple period comparisons
- **Structured Logging**: Winston-based logging with optional Graylog integration
- **Request Tracing**: Automatic trace ID generation for request tracking
- **Health Checks**: Application and database health monitoring endpoints
- **Type Safety**: Full TypeScript implementation with DTOs and validation
- **Docker Ready**: Containerized with Docker Compose for easy deployment

## 🛠️ Tech Stack

- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.7
- **Database**: MySQL 8.0+ (with ClickHouse-compatible queries)
- **Logging**: Winston with Graylog support
- **Validation**: class-validator, class-transformer
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose
- **Process Management**: PM2

## 📋 Prerequisites

- Node.js 22.x or higher
- Docker and Docker Compose (for containerized deployment)
- MySQL 8.0+ or ClickHouse (for database)

## 🚀 Quick Start

### Using Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd business-insights
   ```

2. **Create environment file**
   ```bash
   # Create .env file with the following variables:
   # PORT=3000
   # NODE_ENV=development
   # DB_MYSQL_HOST=mysql
   # DB_MYSQL_PORT=3306
   # DB_MYSQL_USER=insights_user
   # DB_MYSQL_PASSWORD=CHANGE_ME_IN_PRODUCTION
   # DB_MYSQL_DATABASE=business_insights
   # GRAYLOG_HOST= (optional)
   # GRAYLOG_PORT=12201 (optional)
   # logLevel=info
   ```

3. **Start services**
   ```bash
   docker compose up --build
   ```

   The API will be available at `http://localhost:3000`

### Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   
   Create a `.env` file in the root directory with:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_MYSQL_HOST=localhost
   DB_MYSQL_PORT=3306
   DB_MYSQL_USER=insights_user
   DB_MYSQL_PASSWORD=your_secure_password
   DB_MYSQL_DATABASE=business_insights
   DB_MYSQL_CONNECTION_LIMIT=10
   GRAYLOG_HOST= (optional)
   GRAYLOG_PORT=12201 (optional)
   logLevel=info
   ```

3. **Start development server**
   ```bash
   npm run start:dev
   ```

4. **Run tests**
   ```bash
   # Unit tests
   npm run test
   
   # E2E tests
   npm run test:e2e
   
   # Coverage
   npm run test:cov
   ```

## 📚 API Documentation

### Interactive API Documentation (Swagger)

Once the application is running, visit:
```
http://localhost:3000/api-docs
```

This provides an interactive Swagger UI where you can:
- Explore all available endpoints
- View request/response schemas
- Test endpoints directly from the browser
- Download OpenAPI specification

### Base URL
```
http://localhost:3000/api
```

### API Examples

See the [`examples/`](examples/) directory for:
- **REST Client examples** (`api-examples.http`) - For VS Code REST Client
- **Postman Collection** (`postman-collection.json`) - Import into Postman
- **Usage guide** (`examples/README.md`) - Detailed examples and scenarios

### Health Endpoints

#### Health Check
```http
GET /health
```

**Response:**
```json
"ok"
```

#### Database Health Check
```http
GET /db-health
```

**Response:**
```json
{
  "status": "healthy",
  "database": "connected",
  "poolStats": {
    "isConnected": true,
    "poolExists": true
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Sales Endpoints

#### Get Net Sales
```http
POST /api/sales/net-sales
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1", "branch-2"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

**Response:**
```json
[
  {
    "value": 125000.50,
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-01-31T23:59:59Z"
  }
]
```

#### Get Average Ticket Size
```http
POST /api/sales/avg-ticket-size
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

#### Get Total Sales
```http
POST /api/sales/total-sales
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1", "branch-2"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

#### Get Top Branches
```http
POST /api/sales/top-branches
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1", "branch-2"],
  "search_period": {
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-01-31T23:59:59Z"
  }
}
```

**Response:**
```json
[
  {
    "branch_id": "branch-1",
    "branch_name": "Downtown Branch",
    "branch_name_ar": "الفرع الرئيسي",
    "total_sales": 50000.00,
    "total_orders": 250
  }
]
```

### Orders Endpoints

#### Get Total Orders
```http
POST /api/orders/total-orders
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

#### Get Total Customers
```http
POST /api/orders/total-customers
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

#### Get Most Selling Items
```http
POST /api/orders/most-selling-items
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1"],
  "search_period": {
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-01-31T23:59:59Z"
  }
}
```

**Response:**
```json
[
  {
    "item_id": "item-123",
    "item_name": "Product Name",
    "item_name_ar": "اسم المنتج",
    "total_orders": 150
  }
]
```

### Reviews Endpoints

#### Get Feedback Metrics
```http
POST /api/reviews/feedback
Content-Type: application/json

{
  "store_id": "store-123",
  "branch_ids": ["branch-1"],
  "search_periods": [
    {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z"
    }
  ]
}
```

**Response:**
```json
[
  {
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-01-31T23:59:59Z",
    "unresolved_bad_reviews_count": 5,
    "average_rating": 4.2,
    "resolved_reviews_count": 10,
    "total_bad_reviews_count": 15,
    "resolution_rate_benchmark": 0.75
  }
]
```

## 🧪 Testing

### Running Tests

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# E2E tests
npm run test:e2e

# Debug tests
npm run test:debug
```

### Test Structure

- **Unit Tests**: Located alongside source files (`.spec.ts`)
- **E2E Tests**: Located in `/test` directory
- **Coverage**: Generated in `/coverage` directory

## 🐳 Docker Deployment

### Using Docker Compose

The project includes a complete Docker Compose setup with the application and database:

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f app

# Stop services
docker compose down

# Rebuild and restart
docker compose up --build --force-recreate
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Application
PORT=3000
NODE_ENV=production

# Database
DB_MYSQL_HOST=mysql
DB_MYSQL_PORT=3306
DB_MYSQL_USER=insights_user
DB_MYSQL_PASSWORD=secure_password
DB_MYSQL_DATABASE=business_insights
DB_MYSQL_CONNECTION_LIMIT=10

# Logging (Optional)
GRAYLOG_HOST=graylog.example.com
GRAYLOG_PORT=12201
logLevel=info
```

## ☁️ Cloud Deployment

### AWS Deployment

1. **Build Docker image**
   ```bash
   docker build -t business-insights:latest .
   ```

2. **Push to ECR**
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
   docker tag business-insights:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/business-insights:latest
   docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/business-insights:latest
   ```

3. **Deploy to ECS/Fargate** using the pushed image

### Other Cloud Platforms

- **Google Cloud Run**: Use the Dockerfile with Cloud Run
- **Azure Container Instances**: Deploy using Azure CLI
- **Heroku**: Use Heroku container registry
- **DigitalOcean**: Use App Platform or Droplets

## 📊 Database Schema

For detailed database schema information, see [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

The application expects the following tables:
- `orders_consolidation` - Consolidated order data
- `order_items` - Individual order items  
- `reviews` - Customer reviews and ratings
- `stores_segmentation` - Store segmentation data

**Note**: Table names can be configured by modifying the repository implementations if needed.

## 📁 Project Structure

```
business-insights/
├── src/
│   ├── app/                 # Main application module
│   ├── common/              # Shared utilities, DTOs, interceptors
│   │   ├── config/          # Configuration files
│   │   ├── dto/             # Data Transfer Objects
│   │   ├── interceptors/    # HTTP interceptors
│   │   ├── services/        # Shared services
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utility functions
│   ├── database/            # Database module and services
│   │   └── mysql/           # MySQL/ClickHouse service
│   ├── logger/              # Logging module
│   ├── orders/              # Orders module
│   │   └── repositories/    # Data access layer
│   ├── reviews/             # Reviews module
│   │   └── repositories/    # Data access layer
│   ├── sales/               # Sales module
│   │   └── repositories/    # Data access layer
│   └── main.ts              # Application entry point
├── test/                    # E2E tests
├── docker-compose.yml       # Docker Compose configuration
├── Dockerfile              # Docker image definition
├── package.json            # Dependencies and scripts
└── tsconfig.json           # TypeScript configuration
```

## 🔒 Security Considerations

- All database queries use parameterized statements to prevent SQL injection
- Input validation using class-validator DTOs
- Environment variables for sensitive configuration
- CORS enabled (configure appropriately for production)
- Structured error handling without exposing internal details

## 📝 Development Guidelines

### Code Style

- Follow NestJS best practices
- Use TypeScript strict mode
- Implement proper error handling
- Add JSDoc comments for public APIs
- Write tests for new features

### Commit Messages

Follow conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `test:` Test additions/changes
- `refactor:` Code refactoring
- `chore:` Maintenance tasks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

Built with ❤️ using NestJS

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [Winston](https://github.com/winstonjs/winston) - Logging library
- [TypeScript](https://www.typescriptlang.org/) - Typed JavaScript

---

**Note**: This is a demo/portfolio project. For production use, ensure proper security hardening, rate limiting, authentication, and monitoring are implemented.
