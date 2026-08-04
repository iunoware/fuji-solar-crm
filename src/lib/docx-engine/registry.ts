/**
 * FUJI SOLAR CRM - Centralized DOCX Placeholder Registry
 * All placeholders used by uploaded DOCX quotation templates are registered here.
 */

export interface PlaceholderInfo {
  key: string;
  category: "customer" | "quotation" | "commercial" | "technical" | "company" | "dynamic" | "loops";
  description: string;
  exampleValue: string;
}

export const PLACEHOLDER_REGISTRY: Record<string, PlaceholderInfo> = {
  // ── Customer Snapshot ───────────────────────────────────────────────────
  "customer_name": { key: "customer_name", category: "customer", description: "Full name of customer", exampleValue: "Aditi Sharma" },
  "customer_phone": { key: "customer_phone", category: "customer", description: "Contact number", exampleValue: "+91 98765 43210" },
  "customer_email": { key: "customer_email", category: "customer", description: "Customer email address", exampleValue: "aditi@example.com" },
  "customer_address": { key: "customer_address", category: "customer", description: "Installation / billing address", exampleValue: "123 Main Street, T. Nagar" },
  "customer_city": { key: "customer_city", category: "customer", description: "Customer city location", exampleValue: "Chennai" },

  // ── Quotation Master Info ────────────────────────────────────────────────
  "quotation_number": { key: "quotation_number", category: "quotation", description: "Unique quotation document code", exampleValue: "Q-2026-001" },
  "quotation_date": { key: "quotation_date", category: "quotation", description: "Date of quotation issuance", exampleValue: "2026-08-04" },
  "validity": { key: "validity", category: "quotation", description: "Quotation offer validity duration", exampleValue: "15 Days" },
  "version": { key: "version", category: "quotation", description: "Document revision number", exampleValue: "1" },
  "status": { key: "status", category: "quotation", description: "Quotation approval status", exampleValue: "Draft" },
  "notes": { key: "notes", category: "quotation", description: "Customer terms and scope notes", exampleValue: "Includes net-metering liaison." },
  "internal_remarks": { key: "internal_remarks", category: "quotation", description: "Internal staff notes", exampleValue: "Customer requested quick dispatch." },
  "prepared_by": { key: "prepared_by", category: "quotation", description: "Sales engineer / preparer name", exampleValue: "Rahul Kumar" },
  "created_by": { key: "created_by", category: "quotation", description: "User who created the record", exampleValue: "Rahul Kumar" },
  "approved_by": { key: "approved_by", category: "quotation", description: "Super Admin who approved quotation", exampleValue: "Admin User" },

  // ── Commercial Engine Outputs ──────────────────────────────────────────
  "subtotal": { key: "subtotal", category: "commercial", description: "Calculated subtotal before tax/subsidy", exampleValue: "₹ 2,90,000" },
  "amount": { key: "amount", category: "commercial", description: "Base equipment amount", exampleValue: "₹ 2,90,000" },
  "discount": { key: "discount", category: "commercial", description: "Discount deduction amount", exampleValue: "₹ 10,000" },
  "gst": { key: "gst", category: "commercial", description: "GST percentage rate", exampleValue: "13.8" },
  "gst_amount": { key: "gst_amount", category: "commercial", description: "Calculated GST tax amount", exampleValue: "₹ 38,640" },
  "additional_charges": { key: "additional_charges", category: "commercial", description: "Freight and installation charges", exampleValue: "₹ 5,000" },
  "subsidy_amount": { key: "subsidy_amount", category: "commercial", description: "Government subsidy deduction", exampleValue: "₹ 78,000" },
  "total_project_cost": { key: "total_project_cost", category: "commercial", description: "Total project cost including GST & charges", exampleValue: "₹ 3,33,640" },
  "net_investment": { key: "net_investment", category: "commercial", description: "Net cost after subsidy deduction", exampleValue: "₹ 2,55,640" },
  "final_amount": { key: "final_amount", category: "commercial", description: "Final payable quotation amount", exampleValue: "₹ 2,55,640" },
  "grand_total": { key: "grand_total", category: "commercial", description: "Tax-inclusive grand total", exampleValue: "₹ 2,55,640" },
  "amount_in_words": { key: "amount_in_words", category: "commercial", description: "Amount formatted in Indian Rupee words", exampleValue: "Rupees Two Lakh Fifty Five Thousand Six Hundred Forty Only" },
  "rate_per_kw": { key: "rate_per_kw", category: "commercial", description: "Solar system pricing per KW", exampleValue: "₹ 58,000" },
  "payment_terms": { key: "payment_terms", category: "commercial", description: "Payment milestone terms", exampleValue: "40% Advance, 50% Delivery, 10% Installation" },

  // ── Technical Specs: Solar System ──────────────────────────────────────
  "system_kw": { key: "system_kw", category: "technical", description: "Capacity rating in KW", exampleValue: "5.0 KW" },
  "variant": { key: "variant", category: "technical", description: "Solar system variant (On Grid, Off Grid, Hybrid)", exampleValue: "On Grid" },
  "project_type": { key: "project_type", category: "technical", description: "Property building type", exampleValue: "Residential" },
  "subsidy_scheme": { key: "subsidy_scheme", category: "technical", description: "Surya Ghar subsidy scheme", exampleValue: "PM Surya Ghar Yojana" },
  "panel_brand": { key: "panel_brand", category: "technical", description: "PV panel module brand", exampleValue: "Waaree / Adani" },
  "panel_wattage": { key: "panel_wattage", category: "technical", description: "Individual panel wattage rating", exampleValue: "540 W" },
  "panel_quantity": { key: "panel_quantity", category: "technical", description: "Number of PV panels", exampleValue: "10" },
  "inverter_brand": { key: "inverter_brand", category: "technical", description: "Solar inverter brand", exampleValue: "Growatt / Solis" },
  "inverter_model": { key: "inverter_model", category: "technical", description: "Inverter model code", exampleValue: "MIN 5000TL-X" },
  "structure_type": { key: "structure_type", category: "technical", description: "Mounting structure specification", exampleValue: "High Rise GI Structure" },
  "battery": { key: "battery", category: "technical", description: "Battery storage indicator (Yes/No)", exampleValue: "Yes" },
  "battery_make": { key: "battery_make", category: "technical", description: "Lithium battery make", exampleValue: "Fuji Lithium 5kWh" },
  "battery_description": { key: "battery_description", category: "technical", description: "Battery specifications", exampleValue: "LiFePO4 48V 100Ah" },
  "battery_quantity": { key: "battery_quantity", category: "technical", description: "Number of battery units", exampleValue: "1" },
  "annual_generation": { key: "annual_generation", category: "technical", description: "Forecasted annual generation in kWh", exampleValue: "7200 kWh" },
  "monthly_savings": { key: "monthly_savings", category: "technical", description: "Forecasted monthly bill savings", exampleValue: "₹ 4,500" },
  "payback_period": { key: "payback_period", category: "technical", description: "ROI payback duration in years", exampleValue: "5.5 Years" },
  "plant_life": { key: "plant_life", category: "technical", description: "Plant operational lifetime", exampleValue: "25 Years" },
  "eb_number": { key: "eb_number", category: "technical", description: "Electricity Board service number", exampleValue: "EB-04-192-841" },

  // ── Technical Specs: Solar Water Pump ──────────────────────────────────
  "pump_type": { key: "pump_type", category: "dynamic", description: "Solar water pump type", exampleValue: "Submersible Pump" },
  "pump_motor": { key: "pump_motor", category: "dynamic", description: "Pump motor capacity and specifications", exampleValue: "5 HP Brushless DC Motor" },
  "pipe_details": { key: "pipe_details", category: "dynamic", description: "Delivery pipe details", exampleValue: "2 inch HDPE (80m)" },
  "pump_warranty": { key: "pump_warranty", category: "dynamic", description: "Pump & controller warranty", exampleValue: "3 Years" },
  "plant_cost": { key: "plant_cost", category: "dynamic", description: "Base equipment cost of pump plant", exampleValue: "₹ 2,20,000" },
  "solar_camera_cost": { key: "solar_camera_cost", category: "dynamic", description: "Solar CCTV monitoring camera cost", exampleValue: "₹ 20,000" },
  "total_installed_capacity_wp": { key: "total_installed_capacity_wp", category: "dynamic", description: "Total installed panel capacity in Wp", exampleValue: "4860 Wp" },

  // ── Technical Specs: Solar Water Heater ────────────────────────────────
  "heater_capacity": { key: "heater_capacity", category: "dynamic", description: "Water heater tank capacity", exampleValue: "200 Liters" },
  "tank_type": { key: "tank_type", category: "dynamic", description: "Storage tank material type", exampleValue: "Inner Stainless Steel SS-304" },
  "tube_type": { key: "tube_type", category: "dynamic", description: "Evacuated glass tube specifications", exampleValue: "Three-Target Solar Vacuum Tubes" },
  "inner_tank_thickness": { key: "inner_tank_thickness", category: "dynamic", description: "Tank wall thickness", exampleValue: "1.2 mm" },
  "stand_material": { key: "stand_material", category: "dynamic", description: "Mounting stand material", exampleValue: "Powder Coated Galvanized Steel" },
  "heater_warranty": { key: "heater_warranty", category: "dynamic", description: "Water heater warranty period", exampleValue: "5 Years" },

  // ── Technical Specs: Solar Street Light ─────────────────────────────────
  "light_pole": { key: "light_pole", category: "dynamic", description: "Street light pole details", exampleValue: "6m Octagonal GI Pole" },
  "light_battery": { key: "light_battery", category: "dynamic", description: "Street light battery specification", exampleValue: "LiFePO4 12V 36Ah" },
  "light_panel": { key: "light_panel", category: "dynamic", description: "Street light PV panel rating", exampleValue: "75W Monocrystalline" },
  "light_led_wattage": { key: "light_led_wattage", category: "dynamic", description: "LED luminaire output rating", exampleValue: "30W LED Light" },
  "light_backup": { key: "light_backup", category: "dynamic", description: "Autonomy battery backup duration", exampleValue: "3 Days Autonomy" },

  // ── Warranties & Company ────────────────────────────────────────────────
  "warranty": { key: "warranty", category: "technical", description: "Overall system warranty", exampleValue: "5 Years Comprehensive Warranty" },
  "company_name": { key: "company_name", category: "company", description: "Company seller name", exampleValue: "Fuji Solar" },
  "company_phone": { key: "company_phone", category: "company", description: "Company contact phone", exampleValue: "+91 98765 43210" },
  "company_email": { key: "company_email", category: "company", description: "Company support email", exampleValue: "info@fujisolar.com" },
  "company_address": { key: "company_address", category: "company", description: "Company head office address", exampleValue: "Chennai, Tamil Nadu, India" },

  // ── Relational Loops ────────────────────────────────────────────────────
  "components": { key: "components", category: "loops", description: "System components list loop (#components)", exampleValue: "[ { component_name, make, description, quantity } ]" },
  "timelines": { key: "timelines", category: "loops", description: "Project execution timeline loop (#timelines)", exampleValue: "[ { stage_name, duration_days } ]" },
};
