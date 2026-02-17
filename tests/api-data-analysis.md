# API Data Structure Analysis
**Endpoint:** `https://7sq2mm2c13.execute-api.ap-south-1.amazonaws.com/prod/masterdata`  
**Date Analyzed:** February 17, 2026

## Response Overview
```json
{
  "success": true,
  "count": 8,
  "vehicles": [...]
}
```

- **Status:** ✅ Success
- **Total Records:** 8 vehicles
- **Response Format:** JSON object with metadata + array

---

## Vehicle Record Structure

### Core Identifiers (5 fields)
| Field | Type | Sample Value | Notes |
|-------|------|--------------|-------|
| `Registration_Number` | String | "TC I 2323" | ⚠️ Varies in format |
| `ChassisNumber` | String | "ME9V1HXCHBD245001" | ✅ Unique identifier (17 chars) |
| `Model_Number` | String | "VS4BLACK" / "VS4GREEN" | Model variant |
| `Display_Serial_Number` | String | "528206f4" | ⚠️ Inconsistent format (some "xxxx", some "CRAU250005") |
| `VCU_Serial_Number` | String | "" | ⚠️ **All empty** |

### Customer Information (9 fields)
| Field | Type | Sample Value | Notes |
|-------|------|--------------|-------|
| `Name` | String | "Akhil Ranga" | ✅ Complete |
| `Email` | String | "akhil@creatara.com" | ✅ Valid format |
| `Phone_Number` | String | "9676304448" | ✅ 10 digits |
| `CustomerMobile` | String | "9676304448" | ⚠️ Duplicate of Phone_Number |
| `Age` | String | "30" | ⚠️ Stored as string, should be number |
| `Gender` | String | "Male" | ✅ All "Male" |
| `Aadhaar_Number` | String | "4251 1654 3212" | ✅ Formatted with spaces |
| `Address` | String | "Kondapur" | ⚠️ Some "NA" |
| `City` | String | "Hyderabad" | ✅ Complete |

### Purchase & Service Data (8 fields)
| Field | Type | Sample Value | Notes |
|-------|------|--------------|-------|
| `Date_of_Purchase` | String | "25/07/2025" | ⚠️ String format (DD/MM/YYYY) |
| `Insurance_Number` | String | "NA" | ⚠️ Many "NA" values |
| `Insurance_Company` | String | "Bajaj" | ✅ Various companies |
| `Service_Cycle` | String | "Cycle 1" | Values: Cycle 1-4 |
| `Service_Cycle_Start_KM` | String | "1" | ⚠️ Stored as string |
| `Service_Cycle_End_KM` | String | "1000" | ⚠️ Stored as string |
| `Subscriptions` | String | "Yes" / "NO" / "" | ⚠️ Inconsistent (Yes/NO/empty) |
| `User_Profile` | String | "" | ⚠️ **All empty** |

### System Metadata (3 fields)
| Field | Type | Sample Value | Notes |
|-------|------|--------------|-------|
| `DataType` | String | "PRODUCTION" | ✅ All "PRODUCTION" |
| `createdAt` | String (ISO) | "2026-02-17T07:04:39.978Z" | ✅ ISO 8601 timestamp |
| `updatedAt` | String (ISO) | "2026-02-17T07:04:39.978Z" | ✅ ISO 8601 timestamp |

### Vehicle Specifications (100+ fields)

#### Battery System (9 fields)
- `Battery_Capacity_KWh`: "4.3" (all same)
- `Battery_Type`: "Fixed" (all same)
- `Battery_Make`: "Micronix" (all same)
- `Battery_Weight_kgs`: "35" (all same)
- `Battery_Warranty`: "" ⚠️ **All empty**
- `Battery_Portability`: "" ⚠️ **All empty**
- `Battery_Serial_Number`: "" ⚠️ **All empty**
- `Battery_temperature_C`: "" ⚠️ **All empty**
- `Number_of_Batteries`: "" ⚠️ **All empty**
- `BMS_Make`: "" ⚠️ **All empty**

#### Motor System (13 fields)
- `Motor_Type`: "Electric" (all same)
- `Motor_Peak_power_KW`: "5" (all same)
- `Motor_Rated_power_KW`: "4" (all same)
- `Motor_IP_Rating`: **VARIES** - "IP66", "IP67", "IP68", "IP69"
- `Motor_Placement`: "Mid Mount" (all same)
- `Motor_Immobilizer`: "Yes" (all same)
- `Motor_Warranty`: "" ⚠️ **All empty**
- `Motor_Model`: "" ⚠️ **All empty**
- `Motor_code`: "" ⚠️ **All empty**
- `VCU_generation`: "" ⚠️ **All empty**
- `Peak_Torque_Nm_RPM`: "" ⚠️ **All empty**
- `Rated_Torque_Nm_RPM`: "" ⚠️ **All empty**
- `Max_power_KW_RPM`: "" ⚠️ **All empty**

#### Charging System (5 fields)
- `Charger_Type`: "Portable" (all same)
- `Charging_connector_type`: **VARIES** - "Type - 6" through "Type - 9"
- `Charging_time_h`: "" ⚠️ **All empty**
- `Fast_charge_time_h`: "" ⚠️ **All empty**
- `Maximum_charging_power_kW`: "" ⚠️ **All empty**

#### Performance (9 fields)
- `Max_speed_kmh`: "110" (all same)
- `Range_km`: "115" (all same)
- `Acceleration_0_40kmh`: "" ⚠️ **All empty**
- `Consumption_KWh_100km`: "" ⚠️ **All empty**
- `Gradeability_deg`: "" ⚠️ **All empty**

#### Dimensions & Weights (7 fields)
- `Length_mm`: "1980" (all same)
- `Width_mm`: "640" (all same)
- `Wheelbase_mm`: "1340" (all same)
- `Ground_clearance_mm`: "183" (all same)
- `Kerb_weight_kg`: "140" (all same)
- `Payload_kg`: "200" (all same)
- `Seat_Height_mm`: "" ⚠️ **All empty**

#### Suspension & Brakes (6 fields)
- `Front_suspension`: "Girder System - Mono Shock" (all same)
- `Rear_suspension`: "Adjustable Mono shock" (all same)
- `Front_brakes`: "CBS - Hydraulic" (all same)
- `Rear_brakes`: "CBS" (all same)
- `ABS`: "Yes" (all same)
- `EBS`: "No" (all same)

#### Wheels & Tyres (7 fields)
- `Front_Tyre_Size`: "120/70 -14" (all same)
- `Rear_Tyre_Size`: "120/70 -14" (all same)
- `Wheel_Type`: "Alloy" (all same)
- `Tyre_Type`: "Tubeless" (all same)
- `Front_Wheel_size_in`: "14" (all same)
- `Rear_Wheel_size_in`: "" ⚠️ **All empty**
- `Disc_sizes_mm`: "240" (all same)

#### Electronics & Features (15 fields)
- `Display_Type`: "Digital" (all same)
- `Digital_Display_Type`: "TFT LCD" (all same)
- `Display_Size_in`: "7" (all same)
- `Touch_screen_display`: "Yes" (all same)
- `Mobile_App_connectivity`: "Yes" (all same)
- `Connectivity`: "WiFi/LTE" (all same)
- `RFID`: "Yes" (all same)
- `Keyless_Entry_UID`: **VARIES** - different values per vehicle
- `Ketless_Entry_UID`: "" ⚠️ **All empty** (typo of Keyless?)
- `Keyless_lock_Unlock`: "" ⚠️ **All empty**
- `USB_Port`: "No" (all same)
- `C_Type_Port`: "" ⚠️ **All empty**
- `Headlight_Type`: "LED" (all same)
- `Turn_Signal`: "LED" (all same)
- `Brake_Tail_Light`: "" ⚠️ **All empty**
- `DRL`: "" ⚠️ **All empty**
- `Storage_Light`: "Yes" (all same)
- `Head_Light_Height_Adjustment`: "" ⚠️ **All empty**

#### Riding Features (10 fields)
- `Riding_Modes`: "Eco/Sport/Reverse" (all same)
- `Regenerative_Braking`: "No" (all same)
- `Hill_Hold`: "No" (all same)
- `Side_Stand`: "Yes" (all same)
- `Double_Stand`: **VARIES** - "Yes" or "No"
- `Number_of_seater`: **VARIES** - "1" or "2"
- `Transmission`: "Automatic" (all same)
- `Drive_wheels`: "Rear" (all same)
- `Timing_belt`: "Yes" (all same)
- `Ride_Height_Adjustment`: "No" (all same)

#### Manufacturing (7 fields)
- `Make`: "Creatara" (all same)
- `Model`: "" ⚠️ **All empty**
- `Series`: "E-series" (all same)
- `Colour`: **VARIES** - "BLACK" or "GREEN"
- `Body_type`: "Urban Scooter" (all same)
- `City_manufactured_in`: "Delhi" (all same)
- `Manufacturing_Date`: "" ⚠️ **All empty**
- `Year_from`: "" ⚠️ **All empty**
- `Year_to`: "" ⚠️ **All empty**
- `Trim`: "" ⚠️ **All empty**
- `Generation`: "1st" (all same)
- `Max_storage_capacity_l`: "5" (all same)

---

## Data Quality Issues

### 🔴 Critical Issues
1. **Empty Critical Fields** (32 fields with no data):
   - `VCU_Serial_Number` - All empty
   - `Battery_Serial_Number` - All empty
   - `Battery_Warranty` - All empty
   - `Motor_Warranty` - All empty
   - `Manufacturing_Date` - All empty
   - `Model` - All empty (vs. Model_Number is populated)

2. **Type Inconsistencies**:
   - Numeric values stored as strings: `Age`, `Service_Cycle_Start_KM`, `Service_Cycle_End_KM`
   - Date as string instead of ISO timestamp: `Date_of_Purchase`

3. **Data Duplication**:
   - `Phone_Number` and `CustomerMobile` always identical
   - Suggests database denormalization

### 🟡 Medium Issues
1. **Inconsistent Values**:
   - `Subscriptions`: "Yes" vs "NO" vs "" (mixed case, empty)
   - `Display_Serial_Number`: Varies from hex ("528206f4") to alpha ("CRAU250005") to placeholder ("xxxx")
   - `Address`: Some records have "NA"

2. **Possible Typo**:
   - `Ketless_Entry_UID` (empty) vs `Keyless_Entry_UID` (populated)

3. **Missing Insurance Data**:
   - Many `Insurance_Number` values are "NA"
   - Could impact compliance

### 🟢 Data Validation Passed
- ✅ All chassis numbers are unique 17-char codes
- ✅ Email addresses well-formatted
- ✅ Phone numbers are 10-digit Indian format
- ✅ Timestamps in ISO 8601 format
- ✅ Specification fields consistent across model variants

---

## Field Count Summary
- **Total Fields per Vehicle:** 145 fields
- **Populated Fields:** ~113 fields
- **Empty/Null Fields:** ~32 fields (22% empty)
- **Variable Fields:** 9 fields (differ per vehicle)
- **Static Fields:** 104 fields (same across all records)

---

## Recommendations

### For Database Schema
1. **Normalize Data:**
   - Remove `CustomerMobile` (duplicate of `Phone_Number`)
   - Remove `Ketless_Entry_UID` (likely typo)

2. **Fix Data Types:**
   - Convert `Age` to integer
   - Convert KM values to integers
   - Convert `Date_of_Purchase` to ISO timestamp

3. **Populate Missing Critical Fields:**
   - `VCU_Serial_Number`
   - `Battery_Serial_Number`
   - `Manufacturing_Date`
   - `Model` field

4. **Standardize Values:**
   - `Subscriptions`: Use consistent boolean or "Yes"/"No"
   - `Address`: Replace "NA" with empty string or null

### For Apps Script Integration
1. **Handle Missing Data:**
   - Add null checks for empty fields
   - Provide defaults for critical missing values

2. **Type Conversion:**
   - Parse date strings to Date objects
   - Convert string numbers to integers

3. **Validation Rules:**
   - Ensure Registration_Number uniqueness
   - Validate ChassisNumber format (17 chars)
   - Check email format
   - Validate phone number (10 digits)

---

## Sample Record (Simplified)
```json
{
  "ChassisNumber": "ME9V1HXCHBD245001",
  "Registration_Number": "TC I 2323",
  "Name": "Akhil Ranga",
  "Email": "akhil@creatara.com",
  "Phone_Number": "9676304448",
  "Model_Number": "VS4BLACK",
  "Date_of_Purchase": "25/07/2025",
  "City": "Hyderabad",
  "Service_Cycle": "Cycle 1",
  "Motor_IP_Rating": "IP66",
  "Charging_connector_type": "Type - 6",
  "createdAt": "2026-02-17T07:04:39.978Z"
}
```

---

## API Response Compatibility with main.gs

### ✅ Compatible
- Response format matches expected AWS API structure
- Vehicle array accessible via `response.vehicles`
- All customer fields present
- All specification fields present

### ⚠️ Needs Handling
- Empty string fields should be converted to null in Google Sheets
- Date format conversion needed
- Type casting for numeric fields
- Duplicate field cleanup

### Validation Status
**Overall:** ✅ API response structure is valid and compatible with the sync script

**Data Quality:** 🟡 Acceptable but needs improvement in field population and type consistency
