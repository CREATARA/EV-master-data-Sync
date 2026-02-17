/**
 * API Data Validation Script
 * Tests and validates the structure of the AWS API response
 */

// Sample API response structure for testing
const SAMPLE_API_RESPONSE = {
  "success": true,
  "count": 8,
  "vehicles": [] // Would contain vehicle objects
};

/**
 * Validate the API response structure
 */
function validateAPIResponse(apiResponse) {
  const issues = [];
  const warnings = [];
  const stats = {
    totalRecords: 0,
    emptyFields: {},
    variableFields: {},
    typeIssues: []
  };

  // Check top-level structure
  if (!apiResponse.success) {
    issues.push("API response indicates failure");
  }
  
  if (!Array.isArray(apiResponse.vehicles)) {
    issues.push("'vehicles' field is not an array");
    return { valid: false, issues, warnings, stats };
  }

  stats.totalRecords = apiResponse.vehicles.length;

  // Validate each vehicle record
  apiResponse.vehicles.forEach((vehicle, index) => {
    
    // Check for critical fields
    const criticalFields = [
      'ChassisNumber',
      'Registration_Number',
      'Name',
      'Email',
      'Phone_Number',
      'Model_Number'
    ];

    criticalFields.forEach(field => {
      if (!vehicle[field] || vehicle[field] === '' || vehicle[field] === 'NA') {
        issues.push(`Record ${index + 1}: Missing critical field '${field}'`);
      }
    });

    // Track empty fields
    Object.keys(vehicle).forEach(key => {
      if (vehicle[key] === '' || vehicle[key] === null || vehicle[key] === undefined) {
        stats.emptyFields[key] = (stats.emptyFields[key] || 0) + 1;
      }
    });

    // Validate data types
    if (vehicle.Age && typeof vehicle.Age !== 'number') {
      stats.typeIssues.push(`Record ${index + 1}: 'Age' should be number, got ${typeof vehicle.Age}`);
    }

    if (vehicle.Service_Cycle_Start_KM && typeof vehicle.Service_Cycle_Start_KM !== 'number') {
      warnings.push(`Record ${index + 1}: 'Service_Cycle_Start_KM' stored as string`);
    }

    // Validate email format
    if (vehicle.Email && !vehicle.Email.includes('@')) {
      issues.push(`Record ${index + 1}: Invalid email format`);
    }

    // Validate phone number (should be 10 digits)
    if (vehicle.Phone_Number && !/^\d{10}$/.test(vehicle.Phone_Number)) {
      warnings.push(`Record ${index + 1}: Phone number not 10 digits`);
    }

    // Check for data duplication
    if (vehicle.Phone_Number === vehicle.CustomerMobile) {
      if (!warnings.includes("Duplicate fields: Phone_Number and CustomerMobile")) {
        warnings.push("Duplicate fields: Phone_Number and CustomerMobile");
      }
    }

    // Validate chassis number format (should be 17 characters)
    if (vehicle.ChassisNumber && vehicle.ChassisNumber.length !== 17) {
      issues.push(`Record ${index + 1}: Chassis number should be 17 characters`);
    }

    // Check for inconsistent subscription values
    if (vehicle.Subscriptions && !['Yes', 'No', 'YES', 'NO', ''].includes(vehicle.Subscriptions)) {
      warnings.push(`Record ${index + 1}: Unexpected Subscriptions value: ${vehicle.Subscriptions}`);
    }
  });

  // Calculate empty field percentages
  const emptyFieldReport = Object.keys(stats.emptyFields)
    .filter(key => stats.emptyFields[key] === stats.totalRecords)
    .map(key => key);

  if (emptyFieldReport.length > 0) {
    warnings.push(`${emptyFieldReport.length} fields are empty across all records: ${emptyFieldReport.slice(0, 5).join(', ')}...`);
  }

  return {
    valid: issues.length === 0,
    issues,
    warnings,
    stats: {
      ...stats,
      alwaysEmptyFields: emptyFieldReport
    }
  };
}

/**
 * Test function to run validation on the actual API response
 */
function testAPIDataValidation() {
  console.log('🔍 Starting API data validation...\n');

  // In a real scenario, this would fetch from the API
  const actualResponse = {
    "success": true,
    "count": 8,
    "vehicles": [
      // Paste actual vehicle data here for testing
    ]
  };

  const validationResult = validateAPIResponse(actualResponse);

  console.log('📊 Validation Results:');
  console.log('=====================\n');

  if (validationResult.valid) {
    console.log('✅ API Response is VALID');
  } else {
    console.log('❌ API Response has ISSUES');
  }

  console.log(`\n📈 Statistics:`);
  console.log(`   Total Records: ${validationResult.stats.totalRecords}`);
  console.log(`   Always Empty Fields: ${validationResult.stats.alwaysEmptyFields.length}`);

  if (validationResult.issues.length > 0) {
    console.log(`\n🔴 Issues (${validationResult.issues.length}):`);
    validationResult.issues.forEach(issue => console.log(`   - ${issue}`));
  }

  if (validationResult.warnings.length > 0) {
    console.log(`\n🟡 Warnings (${validationResult.warnings.length}):`);
    validationResult.warnings.forEach(warning => console.log(`   - ${warning}`));
  }

  if (validationResult.stats.alwaysEmptyFields.length > 0) {
    console.log(`\n📋 Always Empty Fields (${validationResult.stats.alwaysEmptyFields.length}):`);
    validationResult.stats.alwaysEmptyFields.slice(0, 10).forEach(field => {
      console.log(`   - ${field}`);
    });
    if (validationResult.stats.alwaysEmptyFields.length > 10) {
      console.log(`   ... and ${validationResult.stats.alwaysEmptyFields.length - 10} more`);
    }
  }

  return validationResult;
}

/**
 * Quick field count analysis
 */
function analyzeFieldCounts(apiResponse) {
  if (!apiResponse.vehicles || apiResponse.vehicles.length === 0) {
    console.log('No vehicles to analyze');
    return;
  }

  const firstVehicle = apiResponse.vehicles[0];
  const totalFields = Object.keys(firstVehicle).length;
  
  const emptyCount = Object.values(firstVehicle).filter(v => 
    v === '' || v === null || v === undefined
  ).length;

  const populatedCount = totalFields - emptyCount;

  console.log('📊 Field Analysis:');
  console.log(`   Total Fields: ${totalFields}`);
  console.log(`   Populated: ${populatedCount} (${Math.round(populatedCount/totalFields*100)}%)`);
  console.log(`   Empty: ${emptyCount} (${Math.round(emptyCount/totalFields*100)}%)`);
}

/**
 * Extract unique values for a specific field across all vehicles
 */
function getUniqueFieldValues(apiResponse, fieldName) {
  if (!apiResponse.vehicles) return [];
  
  const values = apiResponse.vehicles
    .map(v => v[fieldName])
    .filter(v => v !== '' && v !== null && v !== undefined);
  
  return [...new Set(values)];
}

/**
 * Find records with specific criteria
 */
function findVehicles(apiResponse, criteria) {
  if (!apiResponse.vehicles) return [];
  
  return apiResponse.vehicles.filter(vehicle => {
    return Object.keys(criteria).every(key => {
      return vehicle[key] === criteria[key];
    });
  });
}

// Example usage:
// const blackVehicles = findVehicles(response, { Colour: 'BLACK' });
// const delhiVehicles = findVehicles(response, { City: 'Delhi' });
// const greenModels = findVehicles(response, { Model_Number: 'VS4GREEN' });
