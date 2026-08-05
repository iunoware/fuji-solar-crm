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
  "customer_address": { key: "customer_address", category: "customer", description: "Billing address", exampleValue: "123 Main Street, T. Nagar" },
  "customer_city": { key: "customer_city", category: "customer", description: "Customer city location", exampleValue: "Chennai" },
  "installation_address": { key: "installation_address", category: "customer", description: "Installation site address", exampleValue: "123 Main Street, T. Nagar, Chennai" },
  "lead_source": { key: "lead_source", category: "customer", description: "Customer lead acquisition source", exampleValue: "Website Inquiry" },
  "channel_partner": { key: "channel_partner", category: "customer", description: "Channel partner organization", exampleValue: "Apex Green Energy" },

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
  "document_status": { key: "document_status", category: "quotation", description: "Proposal document generation status", exampleValue: "VERIFIED" },
  "revision_code": { key: "revision_code", category: "quotation", description: "Revision code", exampleValue: "R1" },
  "revision_notes": { key: "revision_notes", category: "quotation", description: "Revision remarks", exampleValue: "Updated panel wattage" },

  // ── Commercial Engine Outputs ──────────────────────────────────────────
  "subtotal": { key: "subtotal", category: "commercial", description: "Calculated subtotal before tax/subsidy", exampleValue: "₹ 2,90,000" },
  "amount": { key: "amount", category: "commercial", description: "Base equipment amount", exampleValue: "₹ 2,90,000" },
  "discount": { key: "discount", category: "commercial", description: "Discount deduction amount", exampleValue: "₹ 10,000" },
  "gst": { key: "gst", category: "commercial", description: "GST percentage rate", exampleValue: "13.8" },
  "gst_amount": { key: "gst_amount", category: "commercial", description: "Calculated GST tax amount", exampleValue: "₹ 38,640" },
  "additional_charges": { key: "additional_charges", category: "commercial", description: "Freight and installation charges", exampleValue: "₹ 5,000" },
  "subsidy_amount": { key: "subsidy_amount", category: "commercial", description: "Government subsidy deduction", exampleValue: "₹ 78,000" },
  "taxable_amount": { key: "taxable_amount", category: "commercial", description: "Taxable amount before GST", exampleValue: "₹ 2,80,000" },
  "total_project_cost": { key: "total_project_cost", category: "commercial", description: "Total project cost including GST & charges", exampleValue: "₹ 3,33,640" },
  "net_investment": { key: "net_investment", category: "commercial", description: "Net cost after subsidy deduction", exampleValue: "₹ 2,55,640" },
  "final_amount": { key: "final_amount", category: "commercial", description: "Final payable quotation amount", exampleValue: "₹ 2,55,640" },
  "grand_total": { key: "grand_total", category: "commercial", description: "Tax-inclusive grand total", exampleValue: "₹ 2,55,640" },
  "amount_in_words": { key: "amount_in_words", category: "commercial", description: "Amount formatted in Indian Rupee words", exampleValue: "Rupees Two Lakh Fifty Five Thousand Six Hundred Forty Only" },
  "rate_per_kw": { key: "rate_per_kw", category: "commercial", description: "Solar system pricing per KW", exampleValue: "₹ 58,000" },
  "unit_price": { key: "unit_price", category: "commercial", description: "Unit price per system", exampleValue: "₹ 2,90,000" },
  "quantity": { key: "quantity", category: "commercial", description: "Quantity of system units", exampleValue: "1" },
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
  "tariff": { key: "tariff", category: "technical", description: "Electricity tariff category", exampleValue: "Domestic LT-1A" },
  "plant_capacity": { key: "plant_capacity", category: "technical", description: "Plant AC/DC capacity rating", exampleValue: "5.0 KW" },
  "required_space": { key: "required_space", category: "technical", description: "Required rooftop surface space", exampleValue: "450 Sq. Ft." },
  "scheme_type": { key: "scheme_type", category: "technical", description: "Government subsidy scheme type", exampleValue: "Central Subsidy" },
  "reference": { key: "reference", category: "technical", description: "Inquiry or assessment reference", exampleValue: "Direct Inquiry" },
  "serial_number": { key: "serial_number", category: "technical", description: "Quotation serial code", exampleValue: "SN-2026-88" },
  "government_approval": { key: "government_approval", category: "technical", description: "Government / DISCOM approval scope", exampleValue: "DISCOM Net-Metering sanction included" },
  "civil_work": { key: "civil_work", category: "technical", description: "Civil foundation scope", exampleValue: "Concrete footings and structure grouting included" },
  "energy_rate": { key: "energy_rate", category: "technical", description: "Energy tariff rate per kWh", exampleValue: "₹ 8.50" },
  "eb_bill_before_solar": { key: "eb_bill_before_solar", category: "technical", description: "Monthly EB bill before solar installation", exampleValue: "₹ 4,500" },
  "eb_bill_after_solar": { key: "eb_bill_after_solar", category: "technical", description: "Monthly EB bill after solar installation", exampleValue: "₹ 400" },
  "module_product_warranty": { key: "module_product_warranty", category: "technical", description: "PV module product warranty", exampleValue: "12 Years Product Warranty" },
  "module_performance_warranty": { key: "module_performance_warranty", category: "technical", description: "PV module linear performance warranty", exampleValue: "25 Years Linear Power Output Warranty" },
  "inverter_warranty": { key: "inverter_warranty", category: "technical", description: "Solar inverter warranty duration", exampleValue: "5 Years Comprehensive Warranty" },
  "submitted_to": { key: "submitted_to", category: "technical", description: "Recipient submitted to", exampleValue: "Aditi Sharma" },

  // ── Technical Specs: Solar Water Pump ──────────────────────────────────
  "pump_capacity": { key: "pump_capacity", category: "dynamic", description: "Solar water pump rating", exampleValue: "5 HP" },
  "pump_type": { key: "pump_type", category: "dynamic", description: "Solar water pump type", exampleValue: "Submersible Pump" },
  "head_in_meters": { key: "head_in_meters", category: "dynamic", description: "Total dynamic head in meters", exampleValue: "80 M" },
  "discharge_lpd": { key: "discharge_lpd", category: "dynamic", description: "Daily water discharge rate", exampleValue: "50,000 LPD" },
  "motor_rating_hp": { key: "motor_rating_hp", category: "dynamic", description: "Pump motor rating in HP", exampleValue: "5 HP" },
  "pv_module_capacity": { key: "pv_module_capacity", category: "dynamic", description: "Total solar array rating", exampleValue: "4860 Wp" },
  "controller_type": { key: "controller_type", category: "dynamic", description: "Solar pump controller model", exampleValue: "MPPT Solar Pump Controller" },
  "pump_warranty": { key: "pump_warranty", category: "dynamic", description: "Pump & controller warranty", exampleValue: "3 Years" },
  "plant_cost": { key: "plant_cost", category: "dynamic", description: "Base equipment cost of pump plant", exampleValue: "₹ 2,20,000" },
  "solar_camera_cost": { key: "solar_camera_cost", category: "dynamic", description: "Solar CCTV monitoring camera cost", exampleValue: "₹ 20,000" },
  "total_installed_capacity_wp": { key: "total_installed_capacity_wp", category: "dynamic", description: "Total installed panel capacity in Wp", exampleValue: "4860 Wp" },
  "annexure_text": { key: "annexure_text", category: "dynamic", description: "Annexure terms text", exampleValue: "Technical Specifications Annexure" },
  "unit_consists": { key: "unit_consists", category: "dynamic", description: "Assembly unit composition", exampleValue: "Pump, Controller, PV Modules, Structure" },
  "gi_structure_height": { key: "gi_structure_height", category: "dynamic", description: "GI structure height", exampleValue: "3 Meters" },
  "civil_scope": { key: "civil_scope", category: "dynamic", description: "Civil foundation work scope", exampleValue: "Concrete foundation included" },
  "plumbing_scope": { key: "plumbing_scope", category: "dynamic", description: "Plumbing and delivery pipe scope", exampleValue: "HDPE delivery pipe included" },
  "time_required": { key: "time_required", category: "dynamic", description: "Execution timeline required", exampleValue: "7 Days" },
  "space_required": { key: "space_required", category: "dynamic", description: "Required surface area", exampleValue: "300 Sq. Ft." },

  // ── Technical Specs: Solar Water Heater ────────────────────────────────
  "heater_capacity": { key: "heater_capacity", category: "dynamic", description: "Water heater tank capacity", exampleValue: "200 Liters" },
  "tank_type": { key: "tank_type", category: "dynamic", description: "Storage tank material type", exampleValue: "Inner Stainless Steel SS-304" },
  "tube_type": { key: "tube_type", category: "dynamic", description: "Evacuated glass tube specifications", exampleValue: "Three-Target Solar Vacuum Tubes" },
  "inner_tank_thickness": { key: "inner_tank_thickness", category: "dynamic", description: "Tank wall thickness", exampleValue: "1.2 mm" },
  "outer_tank_material": { key: "outer_tank_material", category: "dynamic", description: "Outer tank shell material", exampleValue: "Powder Coated GI" },
  "insulation": { key: "insulation", category: "dynamic", description: "Thermal insulation material", exampleValue: "High Density PUF Insulation" },
  "stand_material": { key: "stand_material", category: "dynamic", description: "Mounting stand material", exampleValue: "Powder Coated Galvanized Steel" },
  "backup_heater": { key: "backup_heater", category: "dynamic", description: "Electrical backup heater coil", exampleValue: "2kW Electrical Backup Coil" },
  "heating_coil": { key: "heating_coil", category: "dynamic", description: "Heating element coil type", exampleValue: "Copper Heating Element" },
  "heating_coil_kw": { key: "heating_coil_kw", category: "dynamic", description: "Heating element power rating", exampleValue: "2 kW" },
  "delivery_terms": { key: "delivery_terms", category: "dynamic", description: "Product delivery terms", exampleValue: "Immediate Delivery" },
  "installation_charges": { key: "installation_charges", category: "dynamic", description: "Installation & mounting charges", exampleValue: "₹ 2,500" },
  "heater_warranty": { key: "heater_warranty", category: "dynamic", description: "Water heater warranty period", exampleValue: "5 Years" },

  // ── Technical Specs: Solar Street Light ─────────────────────────────────
  "light_pole": { key: "light_pole", category: "dynamic", description: "Street light pole details", exampleValue: "6m Octagonal GI Pole" },
  "light_battery": { key: "light_battery", category: "dynamic", description: "Street light battery specification", exampleValue: "LiFePO4 12V 36Ah" },
  "light_panel": { key: "light_panel", category: "dynamic", description: "Street light PV panel rating", exampleValue: "75W Monocrystalline" },
  "light_led_wattage": { key: "light_led_wattage", category: "dynamic", description: "LED luminaire output rating", exampleValue: "30W LED Light" },
  "light_backup": { key: "light_backup", category: "dynamic", description: "Autonomy battery backup duration", exampleValue: "3 Days Autonomy" },
  "lumens": { key: "lumens", category: "dynamic", description: "Light output rating in lumens", exampleValue: "3600 Lumens" },
  "luminaire_type": { key: "luminaire_type", category: "dynamic", description: "LED luminaire housing type", exampleValue: "Integrated All-in-One Solar LED" },
  "battery_life": { key: "battery_life", category: "dynamic", description: "Expected battery lifespan", exampleValue: "5 Years Battery Life" },
  "led_life": { key: "led_life", category: "dynamic", description: "Expected LED lifespan", exampleValue: "50,000 Hours LED Life" },
  "transport_and_installation": { key: "transport_and_installation", category: "dynamic", description: "Transport and pole mounting scope", exampleValue: "Transport & Pole Mounting Included" },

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
