# Backend - Escrow AI Platform

NestJS backend application for the Escrow AI Platform.

## Structure

```
src/
  ├── auth/              # Authentication module
  ├── escrow/            # Escrow management module
  ├── documents/         # Document management module
  ├── ai/                # AI processing module
  ├── notifications/     # Notifications module
  ├── app.module.ts      # Root application module
  └── main.ts            # Application entry point
```

## Modules

### Auth Module
Handles user authentication and authorization.
- **Controller**: `/auth`
- **Endpoints**: 
  - `POST /auth/login` - User login
  - `POST /auth/register` - User registration
  - `GET /auth/profile` - Get user profile

### Escrow Module
Manages escrow transactions.
- **Controller**: `/escrow`
- **Endpoints**:
  - `POST /escrow` - Create new escrow
  - `GET /escrow` - List all escrows
  - `GET /escrow/:id` - Get escrow by ID
  - `PUT /escrow/:id` - Update escrow

### Documents Module
Handles document upload and management.
- **Controller**: `/documents`
- **Endpoints**:
  - `POST /documents/upload` - Upload document
  - `GET /documents` - List all documents
  - `GET /documents/:id` - Get document by ID
  - `DELETE /documents/:id` - Delete document

### AI Module
AI-powered document analysis and processing.
- **Controller**: `/ai`
- **Endpoints**:
  - `POST /ai/analyze` - Analyze text/content
  - `POST /ai/generate` - Generate content using AI
  - `POST /ai/process-document` - Process document with AI

### Notifications Module
Manages user notifications.
- **Controller**: `/notifications`
- **Endpoints**:
  - `POST /notifications` - Create notification
  - `GET /notifications` - List all notifications
  - `GET /notifications/:id` - Get notification by ID
  - `PUT /notifications/:id/read` - Mark notification as read

## Environment Variables

Create a `.env` file in the backend root directory with the following variables:

```env
# Application
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/escrow_db?schema=public"

# JWT Authentication
JWT_SECRET=your-secret-key-here-change-in-production
JWT_EXPIRES_IN=24h

# AI Service Configuration
AI_API_KEY=your-ai-api-key-here
AI_MODEL=gpt-4

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_DEST=./uploads

# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
AWS_S3_BUCKET=your-bucket-name

# AWS SQS Configuration
AI_EXTRACTION_QUEUE_NAME=ai-extraction-queue
AI_EXTRACTION_QUEUE_URL=https://sqs.us-east-1.amazonaws.com/123456789012/ai-extraction-queue
```

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

The server will start on `http://localhost:3000`

### Build

```bash
pnpm build
```

### Production

```bash
pnpm start:prod
```

## Database

This project uses Prisma ORM with PostgreSQL. 

### Setup Database

1. Update the `DATABASE_URL` in your `.env` file with your PostgreSQL connection string.

2. Generate Prisma Client:
```bash
pnpm prisma generate
```

3. Run migrations:
```bash
pnpm prisma migrate dev
```

4. (Optional) Open Prisma Studio to view your database:
```bash
pnpm prisma studio
```

### Prisma Models

The following models are defined in `prisma/schema.prisma`:
- **User** - Application users
- **EscrowTransaction** - Escrow transactions
- **Party** - Parties involved in escrow transactions
- **Document** - Documents related to escrow transactions
- **Task** - Tasks related to escrow transactions
- **AiExtraction** - AI-extracted data from documents

### Using Prisma in Services

The `PrismaService` is available globally. Inject it in your services:

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class MyService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }
}
```

## Configuration

The application uses `@nestjs/config` for environment variable management. The `ConfigModule` is configured globally in `app.module.ts`, so you can inject `ConfigService` anywhere in your application.

Example usage:

```typescript
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MyService {
  constructor(private configService: ConfigService) {
    const port = this.configService.get<number>('PORT');
    const jwtSecret = this.configService.get<string>('JWT_SECRET');
  }
}
```

