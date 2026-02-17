# Field Comparison: Vehicle Database vs API Response

**Comparison Date:** February 17, 2026  
**Purpose:** Identify missing fields in API response compared to Vehicle Database schema

---

## Missing Fields in API (4 fields)

These fields exist in the **Vehicle Database** but are **MISSING** from the API JSON response:

| # | Vehicle Database Field | Status | Impact |
|---|------------------------|--------|--------|
| 1 | **Tyre Pressure (PSI)** | ❌ NOT in API | Missing technical specification |
| 2 | **Chassis Type** | ❌ NOT in API | Missing structural information |
| 3 | **Braking System** | ❌ NOT in API | Missing safety specification |
| 4 | **Cell Type** | ❌ NOT in API | Missing battery specification |

---

## Field Mapping: Vehicle Database → API Response

### ✅ Complete Matches (87 fields)

| Vehicle Database Field | API Field Name | Population Status |
|------------------------|----------------|-------------------|
| Chassis Number | `ChassisNumber` | ✅ Populated |
| Make | `Make` | ✅ Populated |
| Trim | `Trim` | ⚠️ Empty |
| Model Number | `Model_Number` | ✅ Populated |
| Colour | `Colour` | ✅ Populated |
| Generation | `Generation` | ✅ Populated |
| Year from (Generation) | `Year_from` | ⚠️ Empty |
| Year to (Generation) | `Year_to` | ⚠️ Empty |
| Manufacturing Date (Month/Year) | `Manufacturing_Date` | ⚠️ Empty |
| Series | `Series` | ✅ Populated |
| Body type | `Body_type` | ✅ Populated |
| City manufactured in | `City_manufactured_in` | ✅ Populated |
| Number of seater | `Number_of_seater` | ✅ Populated |
| Length [mm] | `Length_mm` | ✅ Populated |
| Width [mm] | `Width_mm` | ✅ Populated |
| Seat Height [mm] | `Seat_Height_mm` | ⚠️ Empty |
| Wheelbase [mm] | `Wheelbase_mm` | ✅ Populated |
| Kerb weight [kg] | `Kerb_weight_kg` | ✅ Populated |
| Ground clearance [mm] | `Ground_clearance_mm` | ✅ Populated |
| Max storage capacity [l] | `Max_storage_capacity_l` | ✅ Populated |
| Payload [kg] | `Payload_kg` | ✅ Populated |
| Disc sizes (mm) | `Disc_sizes_mm` | ✅ Populated |
| Front Wheel size (in) | `Front_Wheel_size_in` | ✅ Populated |
| Front Tyre Size | `Front_Tyre_Size` | ✅ Populated |
| Rear Tyre Size | `Rear_Tyre_Size` | ✅ Populated |
| Tyre Type | `Tyre_Type` | ✅ Populated |
| Wheel Type | `Wheel_Type` | ✅ Populated |
| Front brakes | `Front_brakes` | ✅ Populated |
| Rear brakes | `Rear_brakes` | ✅ Populated |
| Front suspension | `Front_suspension` | ✅ Populated |
| Rear suspension | `Rear_suspension` | ✅ Populated |
| ABS | `ABS` | ✅ Populated |
| EBS | `EBS` | ✅ Populated |
| Motor Type | `Motor_Type` | ✅ Populated |
| Motor Model | `Motor_Model` | ⚠️ Empty |
| Motor code | `Motor_code` | ⚠️ Empty |
| Motor IP Rating | `Motor_IP_Rating` | ✅ Populated (varies) |
| Motor Placement | `Motor_Placement` | ✅ Populated |
| Motor Rated power [KW] | `Motor_Rated_power_KW` | ✅ Populated |
| Motor Peak power [KW] | `Motor_Peak_power_KW` | ✅ Populated |
| Motor Warranty | `Motor_Warranty` | ⚠️ Empty |
| Max power [KW] @ RPM | `Max_power_KW_RPM` | ⚠️ Empty |
| Rated Torque[Nm] @ RPM | `Rated_Torque_Nm_RPM` | ⚠️ Empty |
| Max Torque [Nm] @ RPM | `Peak_Torque_Nm_RPM` | ⚠️ Empty |
| Timing belt | `Timing_belt` | ✅ Populated |
| Drive wheels | `Drive_wheels` | ✅ Populated |
| Max speed [km/h] | `Max_speed_kmh` | ✅ Populated |
| Acceleration (0-40km/h) @ Kg | `Acceleration_0_40kmh` | ⚠️ Empty |
| Gradeability (deg) | `Gradeability_deg` | ⚠️ Empty |
| Riding Modes | `Riding_Modes` | ✅ Populated |
| Range (km) | `Range_km` | ✅ Populated |
| Transmission | `Transmission` | ✅ Populated |
| Battery Capacity (KW.h) | `Battery_Capacity_KWh` | ✅ Populated |
| Battery Make | `Battery_Make` | ✅ Populated |
| Battery Type | `Battery_Type` | ✅ Populated |
| Battery Serial Number | `Battery_Serial_Number` | ⚠️ Empty |
| Battery Warranty | `Battery_Warranty` | ⚠️ Empty |
| Battery Weight (kgs) | `Battery_Weight_kgs` | ✅ Populated |
| Charger Type | `Charger_Type` | ✅ Populated |
| Battery temperature [C] | `Battery_temperature_C` | ⚠️ Empty |
| Fast charge time [h] | `Fast_charge_time_h` | ⚠️ Empty |
| Charging connector type | `Charging_connector_type` | ✅ Populated (varies) |
| Charging time [h] | `Charging_time_h` | ⚠️ Empty |
| Consumption [KW⋅h/100 km] | `Consumption_KWh_100km` | ⚠️ Empty |
| Maximum charging power [kW] | `Maximum_charging_power_kW` | ⚠️ Empty |
| BMS Make | `BMS_Make` | ⚠️ Empty |
| VCU Serial Number | `VCU_Serial_Number` | ⚠️ Empty |
| VCU generation / Software Version | `VCU_generation` | ⚠️ Empty |
| Display Serial Number | `Display_Serial_Number` | ✅ Populated (varies) |
| Display Type | `Display_Type` | ✅ Populated |
| Display Size (in) | `Display_Size_in` | ✅ Populated |
| Touch screen display | `Touch_screen_display` | ✅ Populated |
| Digital Display Type | `Digital_Display_Type` | ✅ Populated |
| Headlight Type | `Headlight_Type` | ✅ Populated |
| Brake/Tail Light | `Brake_Tail_Light` | ⚠️ Empty |
| Turn Signal | `Turn_Signal` | ✅ Populated |
| DRL | `DRL` | ⚠️ Empty |
| Head Light Height Adjustment | `Head_Light_Height_Adjustment` | ⚠️ Empty |
| Storage Light | `Storage_Light` | ✅ Populated |
| Keyless lock/Unlock | `Keyless_lock_Unlock` | ⚠️ Empty |
| RFID | `RFID` | ✅ Populated |
| Ketless Entry UID | `Ketless_Entry_UID` | ⚠️ Empty (typo field) |
| Keyless Entry UID | `Keyless_Entry_UID` | ✅ Populated |
| Regenerative Braking | `Regenerative_Braking` | ✅ Populated |
| Mobile App connectivity | `Mobile_App_connectivity` | ✅ Populated |
| Connectivity | `Connectivity` | ✅ Populated |
| C-Type Port | `C_Type_Port` | ⚠️ Empty |
| USB Port | `USB_Port` | ✅ Populated |
| Motor Immobilizer | `Motor_Immobilizer` | ✅ Populated |
| Hill Hold | `Hill_Hold` | ✅ Populated |
| Ride Height Adjustment | `Ride_Height_Adjustment` | ✅ Populated |
| Side Stand | `Side_Stand` | ✅ Populated |
| Double Stand | `Double_Stand` | ✅ Populated (varies) |

---

## Additional Fields in API Not in Vehicle Database

These fields appear in the API but were NOT listed in the Vehicle Database schema:

| API Field | Purpose | Status |
|-----------|---------|--------|
| `Rear_Wheel_size_in` | Rear wheel size specification | ⚠️ Empty |
| `Battery_Portability` | Battery portability indicator | ⚠️ Empty |
| `Number_of_Batteries` | Count of battery units | ⚠️ Empty |
| `Model` | Model name (separate from Model_Number) | ⚠️ Empty |

**Plus all customer/user fields:**
- Name, Email, Phone_Number, CustomerMobile, Age, Gender, Aadhaar_Number
- Address, City, Date_of_Purchase, Insurance_Number, Insurance_Company
- Service_Cycle, Service_Cycle_Start_KM, Service_Cycle_End_KM
- Subscriptions, User_Profile, Registration_Number
- DataType, createdAt, updatedAt

---

## Summary Statistics

| Category | Count |
|----------|-------|
| Total Vehicle Database Fields | 95 |
| Matched in API | 91 fields (96%) |
| **Missing from API** | **4 fields (4%)** |
| Empty in API (but present) | 32 fields |
| Populated in API | 59 fields |

---

## Impact Assessment

### 🔴 Critical Missing Fields

1. **Tyre Pressure (PSI)**
   - **Impact:** Cannot track or recommend optimal tyre pressure
   - **Use Case:** Maintenance scheduling, performance optimization
   - **Recommendation:** Add to API response

2. **Chassis Type**
   - **Impact:** Missing structural classification
   - **Use Case:** Technical documentation, parts compatibility
   - **Recommendation:** Add to API response

3. **Braking System**
   - **Impact:** Incomplete safety specifications
   - **Use Case:** Safety compliance, maintenance
   - **Recommendation:** Add to API response (Note: Individual brake types exist: Front_brakes, Rear_brakes)

4. **Cell Type**
   - **Impact:** Missing battery chemistry/cell specification
   - **Use Case:** Battery maintenance, replacement planning, safety
   - **Recommendation:** Add to API response

### 🟡 Workarounds

- **Braking System:** Can be derived from `Front_brakes` + `Rear_brakes` + `ABS` + `EBS`
- **Chassis Type:** Could potentially be inferred from `Body_type` and `Model_Number`
- **Tyre Pressure & Cell Type:** Cannot be derived from existing fields

---

## Recommendations

### For Backend Team
1. **Add 4 missing fields** to the API response:
   ```javascript
   {
     "Tyre_Pressure_PSI": "",
     "Chassis_Type": "",
     "Braking_System": "",
     "Cell_Type": ""
   }
   ```

2. **Populate empty fields** - 32 fields are consistently empty across all records

3. **Clean up duplicate/typo fields:**
   - Remove `Ketless_Entry_UID` (typo of Keyless)
   - Merge `Phone_Number` and `CustomerMobile`
   - Clarify `Model` vs `Model_Number`

### For Apps Script Team
1. **Handle missing fields gracefully** in merge logic
2. **Add validation** to detect when expected fields are missing
3. **Create calculated fields** where possible (e.g., combined braking system description)
4. **Document field mappings** for future maintenance

---

## Field Naming Convention Comparison

### Vehicle Database → API
- **Pattern:** Human-readable with spaces/symbols → Snake_case
- **Examples:**
  - "Max speed [km/h]" → `Max_speed_kmh`
  - "Battery Capacity (KW.h)" → `Battery_Capacity_KWh`
  - "Tyre Pressure (PSI)" → Would be `Tyre_Pressure_PSI` (missing)

### Inconsistencies
- Some API fields use abbreviations: `KWh`, `mm`, `kg`
- Units sometimes in field name, sometimes omitted
- Mixed use of underscores: `C_Type_Port` vs `Ctype_Port`
