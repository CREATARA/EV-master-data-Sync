# EV Master Data Sync System

A comprehensive data synchronization and management system for Electric Vehicle (EV) master data, integrating Google Apps Script with AWS cloud infrastructure to provide real-time vehicle and customer information via REST API.

---

## 📋 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Data Flow](#data-flow)
- [Components](#components)
- [AWS Infrastructure](#aws-infrastructure)
- [API Endpoints](#api-endpoints)
- [Data Schema](#data-schema)
- [Setup & Deployment](#setup--deployment)
- [Usage](#usage)

---

## 🎯 Overview

This project implements a complete data pipeline for managing Electric Vehicle master data, from manual entry in Google Sheets to cloud-based API delivery. The system handles:

- **Customer Information**: 20+ fields including profile, contact, insurance, and service data
- **Vehicle Production Data**: 85+ technical specifications including motor, battery, chassis, and electronics
- **Digital Assets**: Images, manuals, and videos stored in AWS S3
- **Real-time Synchronization**: Automated sync between Google Sheets and AWS DynamoDB
- **REST API**: Public API endpoints for data retrieval with CORS support

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    MANUAL DATA ENTRY LAYER                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────┐      ┌──────────────────────┐       │
│  │   User Database      │      │  Vehicle Database    │       │
│  │  (Google Sheets)     │      │  (Google Sheets)     │       │
│  │                      │      │                      │       │
│  │ • Customer Profile   │      │ • Model Info         │       │
│  │ • Contact Details    │      │ • Motor Specs        │       │
│  │ • Insurance Info     │      │ • Battery Details    │       │
│  │ • Service Records    │      │ • Chassis Specs      │       │
│  │ • Registration       │      │ • Electronics        │       │
│  └──────────────────────┘      └──────────────────────┘       │
│           │                              │                     │
│           └──────────────┬───────────────┘                     │
└────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                 GOOGLE APPS SCRIPT LAYER                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│              ┌────────────────────────────┐                    │
│              │    main.gs (Apps Script)   │                    │
│              │                            │                    │
│              │  • Merges User Database    │                    │
│              │  • Merges Vehicle Database │                    │
│              │  • Creates Master Data     │                    │
│              │  • Validates Fields        │                    │
│              │  • Prepares for AWS Push   │                    │
│              └────────────────────────────┘                    │
│                           │                                     │
│                           │ (clasp push)                        │
└────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AWS CLOUD LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              AWS Lambda Function                         │  │
│  │  (VehicleMasterDataHandler)                             │  │
│  │                                                          │  │
│  │  • POST: Create/Update Master Data                      │  │
│  │  • GET: Query by Mobile/Chassis                         │  │
│  │  • GET: Retrieve All Vehicles                           │  │
│  │  • S3 Integration for Assets                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│           │                              │                     │
│           ▼                              ▼                     │
│  ┌──────────────────┐          ┌──────────────────┐           │
│  │   DynamoDB       │          │    S3 Bucket     │           │
│  │                  │          │                  │           │
│  │ • VehicleMaster  │          │ • Vehicle Images │           │
│  │   Data Table     │          │ • User Manuals   │           │
│  │ • ModelAssets    │          │ • Demo Videos    │           │
│  │   Table          │          │                  │           │
│  └──────────────────┘          └──────────────────┘           │
│           │                                                     │
└────────────────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API DELIVERY LAYER                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│              ┌────────────────────────────┐                    │
│              │   REST API Endpoints       │                    │
│              │   (API Gateway)            │                    │
│              │                            │                    │
│              │ • CORS Enabled             │                    │
│              │ • JSON Response            │                    │
│              │ • Pre-signed S3 URLs       │                    │
│              │ • Error Handling           │                    │
│              └────────────────────────────┘                    │
│                           │                                     │
│                           ▼                                     │
│              ┌────────────────────────────┐                    │
│              │    End Users / Apps        │                    │
│              └────────────────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### Step 1: Manual Data Entry
**Location**: Google Sheets

1. **User Database Sheet**: Staff manually enters customer information
   - Customer profile and personal details
   - Contact information (phone, email, address)
   - Vehicle ownership details
   - Insurance and registration
   - Service cycle tracking

2. **Vehicle Database Sheet**: Technical team enters production specifications
   - Vehicle model and trim details
   - Motor and battery specifications
   - Chassis and dimension data
   - Electronics and connectivity features
   - Performance metrics

### Step 2: Data Merging (Apps Script)
**Location**: `src/main.gs`

The Google Apps Script performs the following operations:

1. **Read Data**: Fetches data from both User and Vehicle sheets
2. **Validation**: Validates required fields and data formats
3. **Merging**: Combines data based on Chassis Number (primary key)
4. **Transformation**: Formats data according to AWS Lambda schema
5. **Preparation**: Structures data for DynamoDB ingestion

### Step 3: Push to AWS
**Command**: `clasp push`

1. Apps Script sends master data to AWS via HTTP POST to Lambda endpoint
2. Each vehicle record contains both CUSTOMER and PRODUCTION data types
3. Chassis Number serves as the partition key for efficient queries

### Step 4: AWS Lambda Processing
**Function**: VehicleMasterDataHandler

The Lambda function handles incoming data and API requests:

#### Data Ingestion (POST)
```javascript
POST /master-data
Content-Type: application/json

{
  "Chassis_Number": "CH123456789",
  "Name": "John Doe",
  "Phone_Number": "+911234567890",
  "Model_Number": "EV-2024-001",
  // ... all other fields
}
```

**Processing**:
1. Receives master data payload
2. Splits into two DynamoDB records:
   - **CUSTOMER record**: 20 customer-related fields
   - **PRODUCTION record**: 85+ vehicle specification fields
3. Writes to `VehicleMasterData` table with composite key:
   - Partition Key: `ChassisNumber`
   - Sort Key: `DataType` (CUSTOMER | PRODUCTION)

#### Data Storage (DynamoDB)
Two tables are maintained:

**Table 1: VehicleMasterData**
- Stores all customer and production data
- GSI: `CustomerMobile-ChassisNumber-Index` for mobile-based queries

**Table 2: ModelAssets**
- Stores S3 asset references for each model
- Links images, manuals, and videos to model numbers

### Step 5: API Data Retrieval

Users can query the API using three methods:

#### Method 1: Query by Mobile Number
```
GET /master-data?mobile=+911234567890
```
1. Lambda queries GSI `CustomerMobile-ChassisNumber-Index`
2. Retrieves chassis number associated with mobile
3. Fetches complete vehicle and customer data
4. Generates pre-signed S3 URLs for assets
5. Returns merged response

#### Method 2: Query by Chassis Number
```
GET /master-data?chassis=CH123456789
```
1. Lambda queries `VehicleMasterData` by ChassisNumber
2. Retrieves both CUSTOMER and PRODUCTION records
3. Fetches model assets from `ModelAssets` table
4. Generates time-limited S3 URLs (1-hour expiry)
5. Returns complete vehicle profile

#### Method 3: Get All Vehicles
```
GET /master-data
```
1. Lambda performs table scan (admin function)
2. Groups records by chassis number
3. Merges CUSTOMER + PRODUCTION data
4. Returns array of all vehicles

---

## 🧩 Components

### 1. Google Apps Script (`src/main.gs`)
**Purpose**: Data aggregation and synchronization

**Key Functions**:
- Data validation and sanitization
- Field mapping between sheets and AWS schema
- Error handling and logging
- Automated push triggers (time-based, manual, or on-edit)

### 2. AWS Lambda Function
**Runtime**: Node.js (ES6 modules)
**Memory**: Configurable (recommended: 512 MB)
**Timeout**: Configurable (recommended: 30 seconds)

**Dependencies**:
```json
{
  "@aws-sdk/client-dynamodb": "^3.x",
  "@aws-sdk/lib-dynamodb": "^3.x",
  "@aws-sdk/client-s3": "^3.x",
  "@aws-sdk/s3-request-presigner": "^3.x"
}
```

**Key Features**:
- ✅ CORS support for cross-origin requests
- ✅ Comprehensive error handling
- ✅ Detailed CloudWatch logging
- ✅ Pre-signed URL generation for secure S3 access
- ✅ Composite key structure for efficient queries
- ✅ GSI for mobile number lookups

### 3. DynamoDB Tables

#### VehicleMasterData Table
```
Partition Key: ChassisNumber (String)
Sort Key: DataType (String)

GSI: CustomerMobile-ChassisNumber-Index
  - Partition Key: CustomerMobile (String)
  - Sort Key: ChassisNumber (String)
```

#### ModelAssets Table
```
Partition Key: ModelNumber (String)

Attributes:
  - ModelName (String)
  - Specifications (Map)
  - S3Assets (Map)
    - Images (Map)
    - Manuals (Map)
    - Videos (Map)
```

### 4. S3 Bucket
**Name**: `vehicle-assets`

**Structure**:
```
vehicle-assets/
├── models/
│   ├── EV-2024-001/
│   │   ├── images/
│   │   │   ├── main.jpg
│   │   │   └── gallery/
│   │   │       ├── exterior-1.jpg
│   │   │       ├── interior-1.jpg
│   │   │       └── dashboard-1.jpg
│   │   ├── manuals/
│   │   │   ├── user-manual.pdf
│   │   │   └── service-manual.pdf
│   │   └── videos/
│   │       ├── overview.mp4
│   │       └── features.mp4
```

---

## 📊 Data Schema

### Customer Fields (20 total)
| Field | Type | Description |
|-------|------|-------------|
| ChassisNumber | String | Primary identifier |
| DataType | String | "CUSTOMER" |
| User_Profile | String | Profile identifier |
| Name | String | Customer full name |
| Phone_Number | String | Primary contact number |
| Model_Number | String | Vehicle model reference |
| Keyless_Entry_UID | String | Keyless entry identifier |
| Email | String | Email address |
| Address | String | Residential address |
| City | String | City of residence |
| Gender | String | Gender |
| Age | String/Number | Age |
| Aadhaar_Number | String | Government ID |
| Insurance_Number | String | Insurance policy number |
| Insurance_Company | String | Insurance provider |
| Subscriptions | String | Active subscriptions |
| Registration_Number | String | Vehicle registration |
| Date_of_Purchase | String | Purchase date |
| Service_Cycle | String | Current service cycle |
| Service_Cycle_Start_KM | String/Number | Service cycle start odometer |
| Service_Cycle_End_KM | String/Number | Service cycle end odometer |
| CustomerMobile | String | GSI key for queries |

### Production Fields (85+ total)

#### Basic Information (13 fields)
- Make, Model, Trim, Model_Number, Colour, Generation
- Year_from, Year_to, Manufacturing_Date, Series
- Body_type, City_manufactured_in, Number_of_seater

#### Dimensions (9 fields)
- Length_mm, Width_mm, Seat_Height_mm, Wheelbase_mm
- Kerb_weight_kg, Ground_clearance_mm, Max_storage_capacity_l
- Payload_kg, Chassis_Type

#### Wheels & Tires (8 fields)
- Disc_sizes_mm, Front_Wheel_size_in, Rear_Wheel_size_in
- Front_Tyre_Size, Rear_Tyre_Size, Tyre_Type
- Wheel_Type, Tyre_Pressure_PSI

#### Brakes & Suspension (7 fields)
- Braking_System, Front_brakes, Rear_brakes
- Front_suspension, Rear_suspension, ABS, EBS

#### Motor Specifications (14 fields)
- Motor_Type, Motor_Model, Motor_code, Motor_IP_Rating
- Motor_Placement, Motor_Rated_power_KW, Motor_Peak_power_KW
- Motor_Warranty, Max_power_KW_RPM, Rated_Torque_Nm_RPM
- Peak_Torque_Nm_RPM, Timing_belt, Drive_wheels

#### Performance (6 fields)
- Max_speed_kmh, Acceleration_0_40kmh, Gradeability_deg
- Riding_Modes, Range_km, Transmission

#### Battery & Charging (15 fields)
- Battery_Capacity_KWh, Battery_Make, Battery_Type, Cell_Type
- Battery_Serial_Number, Battery_Warranty, Number_of_Batteries
- Battery_Weight_kgs, Battery_Portability, Charger_Type
- Charging_time_h, Battery_temperature_C, Fast_charge_time_h
- Charging_connector_type, Consumption_KWh_100km, Maximum_charging_power_kW

#### Electronics & Control (7 fields)
- BMS_Make, VCU_Serial_Number, VCU_generation
- Display_Serial_Number, Display_Type, Display_Size_in
- Touch_screen_display, Digital_Display_Type

#### Lighting (6 fields)
- Headlight_Type, Brake_Tail_Light, Turn_Signal
- DRL, Head_Light_Height_Adjustment, Storage_Light

#### Security & Connectivity (10 fields)
- Keyless_lock_Unlock, RFID, Ketless_Entry_UID
- Regenerative_Braking, Mobile_App_connectivity, Connectivity
- C_Type_Port, USB_Port, Motor_Immobilizer, Hill_Hold
- Ride_Height_Adjustment, Side_Stand, Double_Stand

---

## 🚀 Setup & Deployment

### Prerequisites
- Google Account with Google Sheets access
- AWS Account with appropriate permissions
- Node.js and npm installed
- Clasp CLI installed (`npm install -g @google/clasp`)

### Google Apps Script Setup

1. **Initialize Clasp**:
```bash
cd EV_Master_Data_Sync
clasp login
clasp create --type standalone --title "EV Master Data Sync"
```

2. **Configure Apps Script**:
- Edit `src/main.gs` with your AWS Lambda endpoint
- Set up triggers for automated sync

3. **Deploy**:
```bash
clasp push
```

### AWS Setup

1. **Create DynamoDB Tables**:
```bash
# VehicleMasterData table
aws dynamodb create-table \
  --table-name VehicleMasterData \
  --attribute-definitions \
    AttributeName=ChassisNumber,AttributeType=S \
    AttributeName=DataType,AttributeType=S \
    AttributeName=CustomerMobile,AttributeType=S \
  --key-schema \
    AttributeName=ChassisNumber,KeyType=HASH \
    AttributeName=DataType,KeyType=RANGE \
  --global-secondary-indexes \
    IndexName=CustomerMobile-ChassisNumber-Index,KeySchema=[{AttributeName=CustomerMobile,KeyType=HASH},{AttributeName=ChassisNumber,KeyType=RANGE}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
  --billing-mode PAY_PER_REQUEST
```

2. **Create S3 Bucket**:
```bash
aws s3 mb s3://vehicle-assets --region us-east-1
```

3. **Deploy Lambda Function**:
```bash
# Package and deploy using AWS CLI or SAM
zip -r function.zip index.mjs node_modules/
aws lambda create-function \
  --function-name VehicleMasterDataHandler \
  --runtime nodejs20.x \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --role arn:aws:iam::YOUR_ACCOUNT:role/lambda-execution-role \
  --environment Variables={S3_BUCKET_NAME=vehicle-assets}
```

4. **Configure API Gateway**:
- Create REST API
- Add Lambda integration
- Enable CORS
- Deploy to stage

---

## 💻 Usage

### For Data Entry Staff

1. Open the User Database Google Sheet
2. Enter customer information in designated columns
3. Save changes (auto-sync enabled)

### For Technical Team

1. Open the Vehicle Database Google Sheet
2. Enter vehicle specifications
3. Save changes

### Triggering Manual Sync

```bash
# From project directory
npm run push
# OR
clasp push
```

### API Usage Examples

#### Get Vehicle by Mobile (JavaScript)
```javascript
const response = await fetch(
  'https://your-api-gateway.amazonaws.com/prod/master-data?mobile=+911234567890'
);
const data = await response.json();

console.log(data.customerInfo.Name);
console.log(data.vehicleInfo.Battery_Capacity_KWh);
console.log(data.modelAssets.assets.Images.MainImage); // Pre-signed URL
```

#### Get Vehicle by Chassis (cURL)
```bash
curl -X GET "https://your-api-gateway.amazonaws.com/prod/master-data?chassis=CH123456789"
```

#### Create/Update Master Data (POST)
```bash
curl -X POST "https://your-api-gateway.amazonaws.com/prod/master-data" \
  -H "Content-Type: application/json" \
  -d '{
    "Chassis_Number": "CH123456789",
    "Name": "John Doe",
    "Phone_Number": "+911234567890",
    "Model_Number": "EV-2024-001",
    "Battery_Capacity_KWh": "3.2"
  }'
```

---

## 📝 API Response Format

### Successful Vehicle Query
```json
{
  "success": true,
  "ChassisNumber": "CH123456789",
  "customerInfo": {
    "ChassisNumber": "CH123456789",
    "DataType": "CUSTOMER",
    "Name": "John Doe",
    "Phone_Number": "+911234567890",
    "Email": "john@example.com",
    "Service_Cycle": "2nd Service",
    "Service_Cycle_Start_KM": "5000",
    "Service_Cycle_End_KM": "10000"
  },
  "vehicleInfo": {
    "ChassisNumber": "CH123456789",
    "DataType": "PRODUCTION",
    "Model_Number": "EV-2024-001",
    "Battery_Capacity_KWh": "3.2",
    "Motor_Peak_power_KW": "5.5",
    "Range_km": "120"
  },
  "modelAssets": {
    "metadata": {
      "ModelNumber": "EV-2024-001",
      "ModelName": "City Cruiser EV"
    },
    "assets": {
      "Images": {
        "MainImage": "https://vehicle-assets.s3.amazonaws.com/...",
        "Gallery": [
          {
            "name": "exterior-1.jpg",
            "url": "https://vehicle-assets.s3.amazonaws.com/..."
          }
        ]
      },
      "Manuals": {
        "UserManual": {
          "name": "user-manual.pdf",
          "url": "https://vehicle-assets.s3.amazonaws.com/...",
          "type": "pdf"
        }
      }
    }
  },
  "lastUpdated": 1708185600000
}
```

### Error Response
```json
{
  "success": false,
  "error": "Vehicle not found",
  "timestamp": "2026-02-17T10:30:00.000Z"
}
```

---

## 🔐 Security Features

- **CORS**: Enabled for cross-origin API access
- **Pre-signed URLs**: Time-limited S3 access (1 hour expiration)
- **IAM Roles**: Lambda execution role with minimal required permissions
- **API Gateway**: Throttling and rate limiting
- **Data Validation**: Input sanitization in Apps Script and Lambda

---

## 📈 Monitoring & Logging

- **CloudWatch Logs**: All Lambda invocations logged
- **DynamoDB Metrics**: Read/write capacity monitoring
- **S3 Access Logs**: Asset access tracking
- **Apps Script Logs**: Sync operation status

---

## 🛠️ Troubleshooting

### Sync Failures
- Check Apps Script execution logs
- Verify AWS Lambda endpoint URL
- Confirm IAM permissions

### API Errors
- Review CloudWatch logs for Lambda function
- Check DynamoDB table status
- Verify CORS configuration

### Missing Assets
- Confirm S3 bucket name in environment variables
- Check S3 object permissions
- Verify ModelAssets table entries

---

## 📄 License

This project is proprietary and confidential.

---

## 👥 Support

For issues or questions, contact the development team.

---

**Last Updated**: February 2026
