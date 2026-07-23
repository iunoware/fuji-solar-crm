export interface PlaceholderInfo {
  key: string;
  category: "customer" | "quotation" | "commercial" | "technical" | "company" | "dynamic";
  description: string;
  exampleValue: string;
}

export const PLACEHOLDER_REGISTRY: Record<string, PlaceholderInfo> = {
  // Customer Info
  "customer_name": { key: "customer_name", category: "customer", description: "Name of the customer", exampleValue: "Aditi Sharma" },
  "customer_phone": { key: "customer_phone", category: "customer", description: "Mobile/phone number of the customer", exampleValue: "+91 98765 43210" },
  "customer_address": { key: "customer_address", category: "customer", description: "Address of the customer", exampleValue: "123 Main Street" },
  "customer_city": { key: "customer_city", category: "customer", description: "City of the customer", exampleValue: "Chennai" },
  
  // Quotation Info
  "quotation_number": { key: "quotation_number", category: "quotation", description: "Unique quotation document number", exampleValue: "Q-2026-001" },
  "quotation_date": { key: "quotation_date", category: "quotation", description: "Date of issuing the quotation", exampleValue: "2026-07-23" },
  "validity": { key: "validity", category: "quotation", description: "Quotation validity duration in days", exampleValue: "15 Days" },
  "version": { key: "version", category: "quotation", description: "Quotation document version", exampleValue: "1" },
  "status": { key: "status", category: "quotation", description: "Quotation status", exampleValue: "Draft" },
  "created_by": { key: "created_by", category: "quotation", description: "Name of the creator user", exampleValue: "Chennai Rep" },
  "notes": { key: "notes", category: "quotation", description: "Public terms or customer notes", exampleValue: "Standard warranty applies" },
  
  // Commercial
  "amount": { key: "amount", category: "commercial", description: "Ex-tax total commercial amount", exampleValue: "250000" },
  "discount": { key: "discount", category: "commercial", description: "Quotation discount value", exampleValue: "10000" },
  "gst": { key: "gst", category: "commercial", description: "GST percentage rate", exampleValue: "13.8" },
  "final_amount": { key: "final_amount", category: "commercial", description: "Tax-inclusive total commercial final amount", exampleValue: "273120" },
  "rate_per_kw": { key: "rate_per_kw", category: "commercial", description: "System pricing rate per KW", exampleValue: "45000" },
  "payment_terms": { key: "payment_terms", category: "commercial", description: "Financial payment structure details", exampleValue: "50% advance, 50% commissioning" },

  // Technical
  "system_kw": { key: "system_kw", category: "technical", description: "Capacity of the solar system in KW", exampleValue: "5.0" },
  "project_type": { key: "project_type", category: "technical", description: "Type of building project", exampleValue: "Residential" },
  "subsidy_scheme": { key: "subsidy_scheme", category: "technical", description: "Surya subsidy scheme applied", exampleValue: "PM Surya Ghar Yojana" },
  "panel_brand": { key: "panel_brand", category: "technical", description: "Solar panel brand manufacturer", exampleValue: "Waaree" },
  "panel_wattage": { key: "panel_wattage", category: "technical", description: "Panel capacity rating in W", exampleValue: "540" },
  "panel_quantity": { key: "panel_quantity", category: "technical", description: "Number of solar panels required", exampleValue: "10" },
  "inverter_brand": { key: "inverter_brand", category: "technical", description: "Power inverter manufacturer", exampleValue: "Growatt" },
  "inverter_model": { key: "inverter_model", category: "technical", description: "Inverter model specification", exampleValue: "MIN 5000TL-X" },
  "structure_type": { key: "structure_type", category: "technical", description: "Mounting structure structural type", exampleValue: "NORMAL" },
  "battery": { key: "battery", category: "technical", description: "Battery storage presence indicator", exampleValue: "Yes" },
  "annual_generation": { key: "annual_generation", category: "technical", description: "Expected annual electricity output in kWh", exampleValue: "7200" },
  "monthly_savings": { key: "monthly_savings", category: "technical", description: "Expected monthly cost savings", exampleValue: "4500" },
  "payback_period": { key: "payback_period", category: "technical", description: "Expected ROI duration in years", exampleValue: "5.2" },
  "plant_life": { key: "plant_life", category: "technical", description: "Expected solar system lifetime in years", exampleValue: "25" },

  // Company Info
  "company_name": { key: "company_name", category: "company", description: "Name of the business seller", exampleValue: "Fuji Solar" },
  "company_phone": { key: "company_phone", category: "company", description: "Contact number for company", exampleValue: "+91 98765 43210" },
  "company_email": { key: "company_email", category: "company", description: "Official email of fuji solar", exampleValue: "info@fujisolar.com" },
  "company_address": { key: "company_address", category: "company", description: "Company registration location", exampleValue: "Chennai, Tamil Nadu, India" },

  // Dynamic / Category specific keys (formData)
  // Solar Water Heater
  "heater_capacity": { key: "heater_capacity", category: "dynamic", description: "Solar water heater capacity", exampleValue: "200 Liters" },
  "tank_type": { key: "tank_type", category: "dynamic", description: "Solar water heater tank type", exampleValue: "Stainless Steel (SS-304)" },
  "tube_type": { key: "tube_type", category: "dynamic", description: "Evacuated vacuum tubes description", exampleValue: "Three-Target Vacuum Tubes" },
  "inner_tank_thickness": { key: "inner_tank_thickness", category: "dynamic", description: "Thickness of water heater tank wall", exampleValue: "1.2 mm" },
  "stand_material": { key: "stand_material", category: "dynamic", description: "Mounting stand material specification", exampleValue: "Galvanized Steel" },
  "heater_warranty": { key: "heater_warranty", category: "dynamic", description: "Water heater warranty duration", exampleValue: "5 Years" },

  // Solar Water Pump
  "pump_type": { key: "pump_type", category: "dynamic", description: "Solar water pump category type", exampleValue: "Submersible" },
  "pump_motor": { key: "pump_motor", category: "dynamic", description: "Pump motor description and capacity", exampleValue: "5 HP DC Brushless" },
  "pipe_details": { key: "pipe_details", category: "dynamic", description: "Details of delivery pipes", exampleValue: "2 inch HDPE - 80m" },
  "pump_warranty": { key: "pump_warranty", category: "dynamic", description: "Water pump warranty duration", exampleValue: "3 Years" },

  // Solar Street Light
  "light_pole": { key: "light_pole", category: "dynamic", description: "Street light pole details", exampleValue: "6 Meters Octagonal G.I." },
  "light_battery": { key: "light_battery", category: "dynamic", description: "Street light battery specification", exampleValue: "LiFePO4 12.8V 36Ah" },
  "light_panel": { key: "light_panel", category: "dynamic", description: "Street light solar panel rating", exampleValue: "75W Monocrystalline" },
  "light_led_wattage": { key: "light_led_wattage", category: "dynamic", description: "Street light LED lamp capacity", exampleValue: "30W High Brightness" },
  "light_backup": { key: "light_backup", category: "dynamic", description: "Street light battery backup duration", exampleValue: "3 Days Autonomy" }
};
