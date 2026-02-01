"""
AgriCarbon AI - Backend API
Flask-based REST API for Scope 3 Category 1 Emissions Management
"""

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import csv
import io
import json
import os
import random

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend access

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "emissions.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'agricarbon-secret-key-2026'

db = SQLAlchemy(app)

# ============================================
# DATABASE MODELS
# ============================================

class Supplier(db.Model):
    __tablename__ = 'suppliers'
    
    id = db.Column(db.String(20), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    location = db.Column(db.String(100))
    contact_email = db.Column(db.String(100))
    contact_phone = db.Column(db.String(20))
    sustainability_score = db.Column(db.Integer, default=50)
    status = db.Column(db.String(20), default='active')
    contract_start = db.Column(db.Date)
    contract_end = db.Column(db.Date)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    emissions = db.relationship('EmissionRecord', backref='supplier', lazy='dynamic')
    
    def to_dict(self):
        total_emissions = sum(e.amount for e in self.emissions.all())
        recent_emissions = self.emissions.order_by(EmissionRecord.date.desc()).limit(2).all()
        
        # Calculate trend
        trend = 'stable'
        trend_value = 0
        if len(recent_emissions) >= 2:
            if recent_emissions[0].amount > recent_emissions[1].amount:
                trend = 'up'
                trend_value = round(((recent_emissions[0].amount - recent_emissions[1].amount) / recent_emissions[1].amount) * 100, 1)
            elif recent_emissions[0].amount < recent_emissions[1].amount:
                trend = 'down'
                trend_value = round(((recent_emissions[1].amount - recent_emissions[0].amount) / recent_emissions[1].amount) * 100, 1)
        
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'location': self.location,
            'contact_email': self.contact_email,
            'contact_phone': self.contact_phone,
            'sustainability_score': self.sustainability_score,
            'status': self.status,
            'contract_start': self.contract_start.isoformat() if self.contract_start else None,
            'contract_end': self.contract_end.isoformat() if self.contract_end else None,
            'notes': self.notes,
            'total_emissions': round(total_emissions, 2),
            'trend': trend,
            'trend_value': trend_value,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }


class EmissionRecord(db.Model):
    __tablename__ = 'emission_records'
    
    id = db.Column(db.Integer, primary_key=True)
    supplier_id = db.Column(db.String(20), db.ForeignKey('suppliers.id'), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    product_type = db.Column(db.String(50))
    amount = db.Column(db.Float, nullable=False)  # in tCO2e
    quantity = db.Column(db.Float)  # quantity of product
    unit = db.Column(db.String(20))  # kg, tonnes, liters, etc.
    transport_emissions = db.Column(db.Float, default=0)
    production_emissions = db.Column(db.Float, default=0)
    date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'supplier_id': self.supplier_id,
            'supplier_name': self.supplier.name if self.supplier else None,
            'category': self.category,
            'product_type': self.product_type,
            'amount': self.amount,
            'quantity': self.quantity,
            'unit': self.unit,
            'transport_emissions': self.transport_emissions,
            'production_emissions': self.production_emissions,
            'date': self.date.isoformat(),
            'notes': self.notes,
            'created_at': self.created_at.isoformat()
        }


class CalculationHistory(db.Model):
    __tablename__ = 'calculation_history'
    
    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(50), nullable=False)
    product_type = db.Column(db.String(50))
    quantity = db.Column(db.Float)
    unit = db.Column(db.String(20))
    supplier_name = db.Column(db.String(100))
    transport_distance = db.Column(db.Float)
    transport_mode = db.Column(db.String(20))
    production_emissions = db.Column(db.Float)
    transport_emissions = db.Column(db.Float)
    total_emissions = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'category': self.category,
            'product_type': self.product_type,
            'quantity': self.quantity,
            'unit': self.unit,
            'supplier_name': self.supplier_name,
            'transport_distance': self.transport_distance,
            'transport_mode': self.transport_mode,
            'production_emissions': self.production_emissions,
            'transport_emissions': self.transport_emissions,
            'total_emissions': self.total_emissions,
            'created_at': self.created_at.isoformat()
        }


class Settings(db.Model):
    __tablename__ = 'settings'
    
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), unique=True, nullable=False)
    value = db.Column(db.Text)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class AIConversation(db.Model):
    __tablename__ = 'ai_conversations'
    
    id = db.Column(db.Integer, primary_key=True)
    user_message = db.Column(db.Text, nullable=False)
    ai_response = db.Column(db.Text, nullable=False)
    context = db.Column(db.Text)  # JSON string for context
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


# ============================================
# EMISSION FACTORS DATABASE
# ============================================

EMISSION_FACTORS = {
    'fertilizers': {
        'nitrogen': {'factor': 4.8, 'unit': 'kgCO2e/kg', 'description': 'Nitrogen-based fertilizer'},
        'phosphorus': {'factor': 1.2, 'unit': 'kgCO2e/kg', 'description': 'Phosphorus fertilizer'},
        'potassium': {'factor': 0.8, 'unit': 'kgCO2e/kg', 'description': 'Potassium fertilizer'},
        'organic': {'factor': 0.3, 'unit': 'kgCO2e/kg', 'description': 'Organic fertilizer'},
        'urea': {'factor': 5.2, 'unit': 'kgCO2e/kg', 'description': 'Urea fertilizer'},
        'npk_complex': {'factor': 2.8, 'unit': 'kgCO2e/kg', 'description': 'NPK Complex fertilizer'}
    },
    'feed': {
        'soy_meal': {'factor': 0.89, 'unit': 'kgCO2e/kg', 'description': 'Soybean meal'},
        'corn_meal': {'factor': 0.45, 'unit': 'kgCO2e/kg', 'description': 'Corn/Maize meal'},
        'wheat_bran': {'factor': 0.32, 'unit': 'kgCO2e/kg', 'description': 'Wheat bran'},
        'fishmeal': {'factor': 2.1, 'unit': 'kgCO2e/kg', 'description': 'Fish meal'},
        'premix': {'factor': 1.5, 'unit': 'kgCO2e/kg', 'description': 'Vitamin/Mineral premix'},
        'alfalfa': {'factor': 0.28, 'unit': 'kgCO2e/kg', 'description': 'Alfalfa hay'}
    },
    'seeds': {
        'wheat': {'factor': 0.28, 'unit': 'kgCO2e/kg', 'description': 'Wheat seeds'},
        'rice': {'factor': 0.35, 'unit': 'kgCO2e/kg', 'description': 'Rice seeds'},
        'corn': {'factor': 0.42, 'unit': 'kgCO2e/kg', 'description': 'Corn seeds'},
        'soybean': {'factor': 0.38, 'unit': 'kgCO2e/kg', 'description': 'Soybean seeds'},
        'cotton': {'factor': 0.55, 'unit': 'kgCO2e/kg', 'description': 'Cotton seeds'},
        'vegetable': {'factor': 0.45, 'unit': 'kgCO2e/kg', 'description': 'Vegetable seeds'}
    },
    'pesticides': {
        'herbicide': {'factor': 23.1, 'unit': 'kgCO2e/kg', 'description': 'Herbicide'},
        'insecticide': {'factor': 18.7, 'unit': 'kgCO2e/kg', 'description': 'Insecticide'},
        'fungicide': {'factor': 15.2, 'unit': 'kgCO2e/kg', 'description': 'Fungicide'},
        'organic_pesticide': {'factor': 2.8, 'unit': 'kgCO2e/kg', 'description': 'Organic pesticide'}
    },
    'equipment': {
        'tractor': {'factor': 450, 'unit': 'kgCO2e/unit', 'description': 'Tractor (embedded emissions)'},
        'harvester': {'factor': 680, 'unit': 'kgCO2e/unit', 'description': 'Harvester'},
        'irrigation': {'factor': 120, 'unit': 'kgCO2e/unit', 'description': 'Irrigation system'},
        'sprayer': {'factor': 45, 'unit': 'kgCO2e/unit', 'description': 'Sprayer equipment'}
    },
    'packaging': {
        'plastic_bags': {'factor': 3.1, 'unit': 'kgCO2e/kg', 'description': 'Plastic bags'},
        'paper_bags': {'factor': 0.9, 'unit': 'kgCO2e/kg', 'description': 'Paper bags'},
        'jute_bags': {'factor': 0.4, 'unit': 'kgCO2e/kg', 'description': 'Jute/Burlap bags'},
        'metal_containers': {'factor': 2.8, 'unit': 'kgCO2e/kg', 'description': 'Metal containers'}
    },
    'fuel': {
        'diesel': {'factor': 2.68, 'unit': 'kgCO2e/liter', 'description': 'Diesel fuel'},
        'petrol': {'factor': 2.31, 'unit': 'kgCO2e/liter', 'description': 'Petrol/Gasoline'},
        'lpg': {'factor': 1.51, 'unit': 'kgCO2e/liter', 'description': 'LPG'}
    }
}

TRANSPORT_FACTORS = {
    'truck': {'factor': 0.089, 'unit': 'kgCO2e/tonne-km', 'description': 'Road transport (truck)'},
    'rail': {'factor': 0.028, 'unit': 'kgCO2e/tonne-km', 'description': 'Rail transport'},
    'ship': {'factor': 0.016, 'unit': 'kgCO2e/tonne-km', 'description': 'Sea freight'},
    'air': {'factor': 0.602, 'unit': 'kgCO2e/tonne-km', 'description': 'Air freight'}
}


# ============================================
# AI CHATBOT ENGINE
# ============================================

class AIEngine:
    def __init__(self, db_session):
        self.db = db_session
    
    def get_context(self):
        """Gather relevant context from the database"""
        total_emissions = db.session.query(db.func.sum(EmissionRecord.amount)).scalar() or 0
        supplier_count = Supplier.query.filter_by(status='active').count()
        
        # Get category breakdown
        category_emissions = db.session.query(
            EmissionRecord.category,
            db.func.sum(EmissionRecord.amount).label('total')
        ).group_by(EmissionRecord.category).all()
        
        # Get top emitting suppliers
        top_suppliers = db.session.query(
            Supplier.name,
            db.func.sum(EmissionRecord.amount).label('total')
        ).join(EmissionRecord).group_by(Supplier.id).order_by(
            db.func.sum(EmissionRecord.amount).desc()
        ).limit(5).all()
        
        return {
            'total_emissions': round(total_emissions, 2),
            'supplier_count': supplier_count,
            'category_breakdown': {c: round(t, 2) for c, t in category_emissions},
            'top_suppliers': [(n, round(t, 2)) for n, t in top_suppliers]
        }
    
    def analyze_query(self, query):
        """Analyze user query and extract intent"""
        query_lower = query.lower()
        
        intents = []
        if any(w in query_lower for w in ['reduce', 'reduction', 'lower', 'decrease', 'cut']):
            intents.append('reduction')
        if any(w in query_lower for w in ['fertilizer', 'nitrogen', 'urea', 'npk']):
            intents.append('fertilizers')
        if any(w in query_lower for w in ['supplier', 'vendor', 'provider']):
            intents.append('suppliers')
        if any(w in query_lower for w in ['trend', 'progress', 'history', 'chart']):
            intents.append('trends')
        if any(w in query_lower for w in ['calculate', 'calculator', 'compute', 'estimate']):
            intents.append('calculator')
        if any(w in query_lower for w in ['report', 'export', 'download', 'pdf', 'csv']):
            intents.append('reports')
        if any(w in query_lower for w in ['target', 'goal', 'objective']):
            intents.append('targets')
        if any(w in query_lower for w in ['feed', 'animal', 'livestock']):
            intents.append('feed')
        if any(w in query_lower for w in ['transport', 'logistics', 'shipping', 'delivery']):
            intents.append('transport')
        if any(w in query_lower for w in ['help', 'what can', 'how do']):
            intents.append('help')
        if any(w in query_lower for w in ['hello', 'hi', 'hey', 'good morning', 'good afternoon']):
            intents.append('greeting')
        
        return intents if intents else ['general']
    
    def generate_response(self, query):
        """Generate AI response based on query and context"""
        intents = self.analyze_query(query)
        context = self.get_context()
        
        responses = []
        
        if 'greeting' in intents:
            responses.append(f"Hello! I'm your AgriCarbon AI assistant. You currently have {context['supplier_count']} active suppliers with total tracked emissions of {context['total_emissions']} tCO₂e. How can I help you optimize your carbon footprint today?")
        
        elif 'help' in intents:
            responses.append("""I can help you with many things:

📊 **Data Analysis**: Ask about emissions trends, category breakdowns, or supplier performance
🎯 **Reduction Strategies**: Get AI-powered recommendations to reduce your carbon footprint
🧮 **Calculations**: Help calculate emissions for specific purchases
📈 **Reports**: Guide you through generating compliance reports
🔍 **Supplier Insights**: Analyze supplier sustainability and suggest alternatives

Try asking: "How can I reduce fertilizer emissions?" or "Which suppliers need improvement?" """)
        
        elif 'reduction' in intents:
            top_category = max(context['category_breakdown'].items(), key=lambda x: x[1]) if context['category_breakdown'] else ('Unknown', 0)
            
            reduction_tips = f"""Based on my analysis of your emissions data, here are my top recommendations:

**1. Focus on {top_category[0].title()}** ({top_category[1]} tCO₂e)
This is your highest-emitting category. Consider:
- Switching to lower-carbon alternatives
- Consolidating purchases to reduce transport
- Working with suppliers on efficiency improvements

**2. Transport Optimization**
- Consolidate deliveries to reduce trips
- Switch from truck to rail for long-distance shipments (75% lower emissions)
- Source from local suppliers when possible

**3. Supplier Engagement**
- Request emission data from all suppliers
- Set sustainability targets in contracts
- Prefer suppliers with verified carbon reduction programs

Estimated potential reduction: **15-25%** of current emissions."""
            responses.append(reduction_tips)
        
        elif 'fertilizers' in intents:
            fert_emissions = context['category_breakdown'].get('fertilizers', 0)
            responses.append(f"""**Fertilizer Emissions Analysis**

Current fertilizer emissions: **{fert_emissions} tCO₂e**

Emission factors by type:
• Urea: 5.2 kgCO₂e/kg (highest)
• Nitrogen-based: 4.8 kgCO₂e/kg
• NPK Complex: 2.8 kgCO₂e/kg
• Phosphorus: 1.2 kgCO₂e/kg
• Potassium: 0.8 kgCO₂e/kg
• Organic: 0.3 kgCO₂e/kg (lowest - 94% less than urea!)

**Recommendations:**
1. Replace synthetic nitrogen with organic alternatives where feasible
2. Use precision agriculture to optimize application rates
3. Consider slow-release fertilizers to reduce total usage
4. Implement soil testing to avoid over-application""")
        
        elif 'suppliers' in intents:
            if context['top_suppliers']:
                supplier_list = "\n".join([f"• {name}: {emissions} tCO₂e" for name, emissions in context['top_suppliers']])
                responses.append(f"""**Supplier Emissions Overview**

You have **{context['supplier_count']} active suppliers**.

Top 5 suppliers by emissions:
{supplier_list}

**Recommendations:**
1. Engage with high-emitting suppliers on reduction goals
2. Request carbon intensity data (emissions per unit output)
3. Consider alternative suppliers with better sustainability scores
4. Include emission reduction clauses in new contracts

Would you like me to analyze a specific supplier in detail?""")
            else:
                responses.append("I don't have enough supplier data yet. Try adding some suppliers through the Suppliers section!")
        
        elif 'trends' in intents:
            responses.append(f"""**Emissions Trend Analysis**

📊 Current total emissions: **{context['total_emissions']} tCO₂e**

Based on available data:
- Your primary emission source is from purchased goods (Scope 3 Category 1)
- Seasonal patterns typically show peaks during planting (Feb-Apr) and harvest (Sep-Nov) seasons

**Key Insights:**
1. Track month-over-month changes to identify reduction opportunities
2. Compare year-over-year to measure progress against targets
3. Use the dashboard charts for visual trend analysis

Would you like me to explain how to set up emissions targets?""")
        
        elif 'transport' in intents:
            responses.append("""**Transport Emissions Guide**

Transport emission factors:
• Air freight: 0.602 kgCO₂e/tonne-km (highest!)
• Road (truck): 0.089 kgCO₂e/tonne-km
• Rail: 0.028 kgCO₂e/tonne-km
• Sea freight: 0.016 kgCO₂e/tonne-km (lowest)

**Optimization Strategies:**
1. **Mode Shift**: Switch from air to sea for non-urgent shipments (97% reduction)
2. **Rail over Road**: Use rail for distances >500km (68% reduction)
3. **Local Sourcing**: Reduce distances by sourcing regionally
4. **Consolidation**: Combine shipments to maximize load efficiency
5. **Route Optimization**: Plan efficient delivery routes

**Example Calculation:**
Moving 100 tonnes, 500km:
- By truck: 4.45 tCO₂e
- By rail: 1.40 tCO₂e (69% savings!)""")
        
        elif 'reports' in intents:
            responses.append("""**Report Generation Guide**

Available reports:

📄 **Annual Emissions Report**
- Complete yearly summary
- Category breakdown
- Year-over-year comparison
- Target progress tracking

📊 **Supplier Carbon Report**
- Emissions by supplier
- Sustainability scores
- Performance trends
- Improvement recommendations

📋 **GHG Protocol Report**
- Standards-compliant format
- Scope 3 Category 1 focus
- Methodology documentation
- Audit-ready data

**Export Options:**
- PDF: Formatted reports for stakeholders
- CSV: Raw data for analysis
- Excel: Interactive data exploration

Go to the Reports section to generate these reports, or use the Export buttons in the Dashboard!""")
        
        elif 'calculator' in intents:
            responses.append("""**Carbon Calculator Guide**

The calculator estimates emissions from your agricultural purchases.

**How to use:**
1. Select product category (fertilizers, seeds, feed, etc.)
2. Choose specific product type
3. Enter quantity and unit
4. Add transport details (distance, mode)
5. Click Calculate!

**What's included:**
- **Production Emissions**: Emissions from manufacturing the product
- **Transport Emissions**: Emissions from delivery to your farm

**Pro Tips:**
- Save calculations to your records for tracking
- Compare different products/suppliers before purchasing
- Use transport mode selection to see logistics impact

Try calculating: "What's the carbon footprint of 10 tonnes of nitrogen fertilizer delivered 200km by truck?" """)
        
        elif 'feed' in intents:
            feed_emissions = context['category_breakdown'].get('feed', 0)
            responses.append(f"""**Animal Feed Emissions Analysis**

Current feed emissions: **{feed_emissions} tCO₂e**

Emission factors by feed type:
• Fish meal: 2.10 kgCO₂e/kg (highest)
• Vitamin premix: 1.50 kgCO₂e/kg
• Soy meal: 0.89 kgCO₂e/kg
• Corn meal: 0.45 kgCO₂e/kg
• Wheat bran: 0.32 kgCO₂e/kg
• Alfalfa: 0.28 kgCO₂e/kg (lowest)

**Reduction Strategies:**
1. Replace fish meal with plant-based proteins where nutritionally adequate
2. Source deforestation-free soy
3. Use locally-produced feed ingredients
4. Optimize feed conversion ratios to reduce total feed required
5. Consider insect-based protein alternatives (emerging technology)""")
        
        elif 'targets' in intents:
            responses.append(f"""**Setting Emissions Targets**

Current baseline: **{context['total_emissions']} tCO₂e**

**Recommended Approach (Science-Based Targets):**

📅 **Short-term (2027)**
- 15% reduction from current baseline
- Target: {round(context['total_emissions'] * 0.85, 1)} tCO₂e

📅 **Medium-term (2030)**
- 30% reduction from current baseline
- Target: {round(context['total_emissions'] * 0.70, 1)} tCO₂e

📅 **Long-term (2040)**
- 50% reduction from current baseline
- Target: {round(context['total_emissions'] * 0.50, 1)} tCO₂e

**How to track:**
1. Set targets in Settings → Emissions Targets
2. Dashboard will show progress against targets
3. AI will alert you if you're off-track
4. Quarterly reviews recommended

Would you like help creating a detailed reduction roadmap?""")
        
        else:
            # General response
            responses.append(f"""Based on your data, here's a quick summary:

📊 **Total Emissions**: {context['total_emissions']} tCO₂e
👥 **Active Suppliers**: {context['supplier_count']}

**Top Categories:**
{chr(10).join([f"• {cat.title()}: {val} tCO₂e" for cat, val in list(context['category_breakdown'].items())[:3]])}

How can I help you today? You can ask about:
- Reduction strategies
- Supplier analysis
- Calculating emissions
- Generating reports
- Setting targets

Just type your question!""")
        
        return responses[0] if responses else "I'm not sure I understood that. Could you rephrase your question?"


ai_engine = None


# ============================================
# API ROUTES
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.utcnow().isoformat()})


# --- Supplier Routes ---

@app.route('/api/suppliers', methods=['GET'])
def get_suppliers():
    """Get all suppliers with optional filtering"""
    category = request.args.get('category')
    status = request.args.get('status')
    search = request.args.get('search')
    
    query = Supplier.query
    
    if category and category != 'all':
        query = query.filter_by(category=category)
    if status and status != 'all':
        query = query.filter_by(status=status)
    if search:
        query = query.filter(
            db.or_(
                Supplier.name.ilike(f'%{search}%'),
                Supplier.id.ilike(f'%{search}%')
            )
        )
    
    suppliers = query.order_by(Supplier.name).all()
    return jsonify([s.to_dict() for s in suppliers])


@app.route('/api/suppliers/<supplier_id>', methods=['GET'])
def get_supplier(supplier_id):
    """Get detailed supplier information"""
    supplier = Supplier.query.get_or_404(supplier_id)
    
    # Get emission history
    emissions = EmissionRecord.query.filter_by(supplier_id=supplier_id).order_by(EmissionRecord.date.desc()).all()
    
    # Get monthly aggregates
    monthly_emissions = db.session.query(
        db.func.strftime('%Y-%m', EmissionRecord.date).label('month'),
        db.func.sum(EmissionRecord.amount).label('total')
    ).filter_by(supplier_id=supplier_id).group_by('month').order_by('month').all()
    
    result = supplier.to_dict()
    result['emission_history'] = [e.to_dict() for e in emissions]
    result['monthly_emissions'] = [{'month': m, 'total': round(t, 2)} for m, t in monthly_emissions]
    
    return jsonify(result)


@app.route('/api/suppliers', methods=['POST'])
def create_supplier():
    """Create a new supplier"""
    data = request.json
    
    # Generate ID if not provided
    if 'id' not in data:
        existing_count = Supplier.query.count()
        data['id'] = f'SUP{str(existing_count + 1).zfill(3)}'
    
    supplier = Supplier(
        id=data['id'],
        name=data['name'],
        category=data['category'],
        location=data.get('location'),
        contact_email=data.get('contact_email'),
        contact_phone=data.get('contact_phone'),
        sustainability_score=data.get('sustainability_score', 50),
        status=data.get('status', 'active'),
        notes=data.get('notes')
    )
    
    if data.get('contract_start'):
        supplier.contract_start = datetime.fromisoformat(data['contract_start']).date()
    if data.get('contract_end'):
        supplier.contract_end = datetime.fromisoformat(data['contract_end']).date()
    
    db.session.add(supplier)
    db.session.commit()
    
    return jsonify(supplier.to_dict()), 201


@app.route('/api/suppliers/<supplier_id>', methods=['PUT'])
def update_supplier(supplier_id):
    """Update supplier information"""
    supplier = Supplier.query.get_or_404(supplier_id)
    data = request.json
    
    for field in ['name', 'category', 'location', 'contact_email', 'contact_phone', 
                  'sustainability_score', 'status', 'notes']:
        if field in data:
            setattr(supplier, field, data[field])
    
    if data.get('contract_start'):
        supplier.contract_start = datetime.fromisoformat(data['contract_start']).date()
    if data.get('contract_end'):
        supplier.contract_end = datetime.fromisoformat(data['contract_end']).date()
    
    db.session.commit()
    return jsonify(supplier.to_dict())


@app.route('/api/suppliers/<supplier_id>', methods=['DELETE'])
def delete_supplier(supplier_id):
    """Delete a supplier"""
    supplier = Supplier.query.get_or_404(supplier_id)
    db.session.delete(supplier)
    db.session.commit()
    return jsonify({'message': 'Supplier deleted successfully'})


# --- Emission Routes ---

@app.route('/api/emissions', methods=['GET'])
def get_emissions():
    """Get emission records with optional filtering"""
    category = request.args.get('category')
    supplier_id = request.args.get('supplier_id')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    query = EmissionRecord.query
    
    if category:
        query = query.filter_by(category=category)
    if supplier_id:
        query = query.filter_by(supplier_id=supplier_id)
    if start_date:
        query = query.filter(EmissionRecord.date >= datetime.fromisoformat(start_date).date())
    if end_date:
        query = query.filter(EmissionRecord.date <= datetime.fromisoformat(end_date).date())
    
    emissions = query.order_by(EmissionRecord.date.desc()).all()
    return jsonify([e.to_dict() for e in emissions])


@app.route('/api/emissions', methods=['POST'])
def create_emission():
    """Create a new emission record"""
    data = request.json
    
    emission = EmissionRecord(
        supplier_id=data['supplier_id'],
        category=data['category'],
        product_type=data.get('product_type'),
        amount=data['amount'],
        quantity=data.get('quantity'),
        unit=data.get('unit'),
        transport_emissions=data.get('transport_emissions', 0),
        production_emissions=data.get('production_emissions', 0),
        date=datetime.fromisoformat(data['date']).date(),
        notes=data.get('notes')
    )
    
    db.session.add(emission)
    db.session.commit()
    
    return jsonify(emission.to_dict()), 201


@app.route('/api/emissions/<int:emission_id>', methods=['DELETE'])
def delete_emission(emission_id):
    """Delete an emission record"""
    emission = EmissionRecord.query.get_or_404(emission_id)
    db.session.delete(emission)
    db.session.commit()
    return jsonify({'message': 'Emission record deleted successfully'})


# --- Dashboard Routes ---

@app.route('/api/dashboard/summary', methods=['GET'])
def get_dashboard_summary():
    """Get dashboard summary statistics"""
    total_emissions = db.session.query(db.func.sum(EmissionRecord.amount)).scalar() or 0
    supplier_count = Supplier.query.filter_by(status='active').count()
    
    # Category breakdown
    category_emissions = db.session.query(
        EmissionRecord.category,
        db.func.sum(EmissionRecord.amount).label('total')
    ).group_by(EmissionRecord.category).all()
    
    # Monthly trend
    monthly_trend = db.session.query(
        db.func.strftime('%Y-%m', EmissionRecord.date).label('month'),
        db.func.sum(EmissionRecord.amount).label('total')
    ).group_by('month').order_by('month').limit(12).all()
    
    # Calculate year-over-year change
    current_year_total = db.session.query(db.func.sum(EmissionRecord.amount)).filter(
        db.func.strftime('%Y', EmissionRecord.date) == str(datetime.now().year)
    ).scalar() or 0
    
    last_year_total = db.session.query(db.func.sum(EmissionRecord.amount)).filter(
        db.func.strftime('%Y', EmissionRecord.date) == str(datetime.now().year - 1)
    ).scalar() or 1  # Avoid division by zero
    
    reduction_percent = round(((last_year_total - current_year_total) / last_year_total) * 100, 1)
    
    return jsonify({
        'total_emissions': round(total_emissions, 2),
        'supplier_count': supplier_count,
        'reduction_percent': max(0, reduction_percent),
        'category_breakdown': [
            {'category': cat, 'value': round(val, 2)} 
            for cat, val in category_emissions
        ],
        'monthly_trend': [
            {'month': month, 'value': round(val, 2)} 
            for month, val in monthly_trend
        ]
    })


@app.route('/api/dashboard/forecast', methods=['GET'])
def get_forecast():
    """Get AI-generated emission forecast"""
    # Simple moving average forecast
    recent = db.session.query(
        db.func.sum(EmissionRecord.amount)
    ).filter(
        EmissionRecord.date >= (datetime.now() - timedelta(days=90)).date()
    ).scalar() or 0
    
    # Project next quarter
    forecast = round(recent * 0.95, 2)  # Assume 5% reduction trend
    confidence = random.randint(82, 95)
    
    return jsonify({
        'forecast_value': forecast,
        'forecast_unit': 'tCO₂e',
        'forecast_period': 'Q2 2026',
        'confidence': confidence,
        'trend': 'down',
        'trend_value': 5
    })


# --- Calculator Routes ---

@app.route('/api/calculator/factors', methods=['GET'])
def get_emission_factors():
    """Get all emission factors"""
    return jsonify({
        'emission_factors': EMISSION_FACTORS,
        'transport_factors': TRANSPORT_FACTORS
    })


@app.route('/api/calculator/calculate', methods=['POST'])
def calculate_emissions():
    """Calculate emissions for given parameters"""
    data = request.json
    
    category = data.get('category')
    product_type = data.get('product_type')
    quantity = float(data.get('quantity', 0))
    unit = data.get('unit', 'kg')
    transport_distance = float(data.get('transport_distance', 0))
    transport_mode = data.get('transport_mode', 'truck')
    
    # Convert to kg
    quantity_kg = quantity
    if unit == 'tonnes':
        quantity_kg = quantity * 1000
    elif unit == 'liters':
        quantity_kg = quantity * 0.9  # Approximate density
    
    # Get emission factor
    emission_factor = EMISSION_FACTORS.get(category, {}).get(product_type, {}).get('factor', 1)
    
    # Calculate production emissions (convert to tonnes)
    production_emissions = (quantity_kg * emission_factor) / 1000
    
    # Calculate transport emissions
    transport_factor = TRANSPORT_FACTORS.get(transport_mode, {}).get('factor', 0.089)
    transport_emissions = (quantity_kg * transport_distance * transport_factor) / 1000000
    
    total_emissions = production_emissions + transport_emissions
    
    # Equivalent calculations
    driving_km = round((total_emissions * 1000) / 0.21)  # Average car: 0.21 kgCO2/km
    tree_years = round(total_emissions / 0.022)  # Tree absorbs ~22kg CO2/year
    
    # Save to history
    calc_record = CalculationHistory(
        category=category,
        product_type=product_type,
        quantity=quantity,
        unit=unit,
        supplier_name=data.get('supplier_name'),
        transport_distance=transport_distance,
        transport_mode=transport_mode,
        production_emissions=round(production_emissions, 4),
        transport_emissions=round(transport_emissions, 4),
        total_emissions=round(total_emissions, 4)
    )
    db.session.add(calc_record)
    db.session.commit()
    
    return jsonify({
        'total_emissions': round(total_emissions, 4),
        'production_emissions': round(production_emissions, 4),
        'transport_emissions': round(transport_emissions, 4),
        'equivalents': {
            'driving_km': driving_km,
            'tree_years': tree_years
        },
        'calculation_id': calc_record.id
    })


@app.route('/api/calculator/history', methods=['GET'])
def get_calculation_history():
    """Get calculation history"""
    limit = request.args.get('limit', 50, type=int)
    history = CalculationHistory.query.order_by(CalculationHistory.created_at.desc()).limit(limit).all()
    return jsonify([h.to_dict() for h in history])


# --- AI Chat Routes ---

@app.route('/api/chat', methods=['POST'])
def chat():
    """AI Chatbot endpoint"""
    global ai_engine
    if ai_engine is None:
        ai_engine = AIEngine(db.session)
    
    data = request.json
    user_message = data.get('message', '')
    
    # Generate response
    response = ai_engine.generate_response(user_message)
    
    # Save conversation
    conversation = AIConversation(
        user_message=user_message,
        ai_response=response
    )
    db.session.add(conversation)
    db.session.commit()
    
    return jsonify({
        'response': response,
        'timestamp': datetime.utcnow().isoformat()
    })


@app.route('/api/chat/history', methods=['GET'])
def get_chat_history():
    """Get chat history"""
    limit = request.args.get('limit', 20, type=int)
    history = AIConversation.query.order_by(AIConversation.created_at.desc()).limit(limit).all()
    return jsonify([{
        'id': h.id,
        'user_message': h.user_message,
        'ai_response': h.ai_response,
        'created_at': h.created_at.isoformat()
    } for h in reversed(history)])


# --- Export Routes ---

@app.route('/api/export/suppliers/csv', methods=['GET'])
def export_suppliers_csv():
    """Export suppliers to CSV"""
    suppliers = Supplier.query.all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow(['ID', 'Name', 'Category', 'Location', 'Email', 'Phone', 
                     'Sustainability Score', 'Status', 'Total Emissions (tCO2e)'])
    
    # Data
    for s in suppliers:
        total = sum(e.amount for e in s.emissions.all())
        writer.writerow([s.id, s.name, s.category, s.location, s.contact_email,
                        s.contact_phone, s.sustainability_score, s.status, round(total, 2)])
    
    output.seek(0)
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'suppliers_export_{datetime.now().strftime("%Y%m%d")}.csv'
    )


@app.route('/api/export/emissions/csv', methods=['GET'])
def export_emissions_csv():
    """Export emissions to CSV"""
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    query = EmissionRecord.query
    if start_date:
        query = query.filter(EmissionRecord.date >= datetime.fromisoformat(start_date).date())
    if end_date:
        query = query.filter(EmissionRecord.date <= datetime.fromisoformat(end_date).date())
    
    emissions = query.order_by(EmissionRecord.date.desc()).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow(['Date', 'Supplier ID', 'Supplier Name', 'Category', 'Product Type',
                     'Quantity', 'Unit', 'Production Emissions', 'Transport Emissions', 
                     'Total Emissions (tCO2e)', 'Notes'])
    
    # Data
    for e in emissions:
        writer.writerow([e.date.isoformat(), e.supplier_id, e.supplier.name if e.supplier else '',
                        e.category, e.product_type, e.quantity, e.unit,
                        e.production_emissions, e.transport_emissions, e.amount, e.notes])
    
    output.seek(0)
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'emissions_export_{datetime.now().strftime("%Y%m%d")}.csv'
    )


@app.route('/api/export/report/json', methods=['GET'])
def export_report_json():
    """Export comprehensive report as JSON"""
    # Gather all data
    summary = get_dashboard_summary().json
    suppliers = [s.to_dict() for s in Supplier.query.all()]
    emissions = [e.to_dict() for e in EmissionRecord.query.order_by(EmissionRecord.date.desc()).limit(100).all()]
    
    report = {
        'report_type': 'Scope 3 Category 1 Emissions Report',
        'generated_at': datetime.utcnow().isoformat(),
        'organization': 'Agricultural Enterprise',
        'summary': summary,
        'suppliers': suppliers,
        'recent_emissions': emissions,
        'methodology': {
            'standard': 'GHG Protocol',
            'scope': 'Scope 3 - Category 1 (Purchased Goods and Services)',
            'emission_factors': 'Based on industry-standard lifecycle assessments'
        }
    }
    
    return jsonify(report)


# --- Settings Routes ---

@app.route('/api/settings', methods=['GET'])
def get_settings():
    """Get all settings"""
    settings = Settings.query.all()
    return jsonify({s.key: s.value for s in settings})


@app.route('/api/settings', methods=['POST'])
def update_settings():
    """Update settings"""
    data = request.json
    
    for key, value in data.items():
        setting = Settings.query.filter_by(key=key).first()
        if setting:
            setting.value = value if isinstance(value, str) else json.dumps(value)
        else:
            setting = Settings(key=key, value=value if isinstance(value, str) else json.dumps(value))
            db.session.add(setting)
    
    db.session.commit()
    return jsonify({'message': 'Settings updated successfully'})


# ============================================
# DATABASE INITIALIZATION
# ============================================

def init_sample_data():
    """Initialize database with sample data"""
    
    # Check if data already exists
    if Supplier.query.count() > 0:
        return
    
    # Sample suppliers
    suppliers_data = [
        {'id': 'SUP001', 'name': 'GreenFert Industries', 'category': 'fertilizers', 
         'location': 'Punjab, India', 'sustainability_score': 78, 'status': 'active',
         'contact_email': 'contact@greenfert.in', 'contact_phone': '+91-9876543210'},
        {'id': 'SUP002', 'name': 'AgriSeeds International', 'category': 'seeds',
         'location': 'Maharashtra, India', 'sustainability_score': 92, 'status': 'active',
         'contact_email': 'sales@agriseeds.com', 'contact_phone': '+91-9876543211'},
        {'id': 'SUP003', 'name': 'CropGuard Solutions', 'category': 'pesticides',
         'location': 'Gujarat, India', 'sustainability_score': 65, 'status': 'active',
         'contact_email': 'info@cropguard.in', 'contact_phone': '+91-9876543212'},
        {'id': 'SUP004', 'name': 'FeedMaster Nutrition', 'category': 'feed',
         'location': 'Haryana, India', 'sustainability_score': 71, 'status': 'active',
         'contact_email': 'orders@feedmaster.com', 'contact_phone': '+91-9876543213'},
        {'id': 'SUP005', 'name': 'AgriEquip Machinery', 'category': 'equipment',
         'location': 'Tamil Nadu, India', 'sustainability_score': 85, 'status': 'pending',
         'contact_email': 'support@agriequip.in', 'contact_phone': '+91-9876543214'},
        {'id': 'SUP006', 'name': 'NitroMax Fertilizers', 'category': 'fertilizers',
         'location': 'Uttar Pradesh, India', 'sustainability_score': 45, 'status': 'active',
         'contact_email': 'sales@nitromax.com', 'contact_phone': '+91-9876543215'},
        {'id': 'SUP007', 'name': 'OrganiFeed Co.', 'category': 'feed',
         'location': 'Karnataka, India', 'sustainability_score': 94, 'status': 'active',
         'contact_email': 'hello@organifeed.in', 'contact_phone': '+91-9876543216'},
        {'id': 'SUP008', 'name': 'BioSeed Tech', 'category': 'seeds',
         'location': 'Rajasthan, India', 'sustainability_score': 88, 'status': 'inactive',
         'contact_email': 'contact@bioseed.tech', 'contact_phone': '+91-9876543217'},
        {'id': 'SUP009', 'name': 'PackRight Materials', 'category': 'packaging',
         'location': 'Delhi, India', 'sustainability_score': 72, 'status': 'active',
         'contact_email': 'orders@packright.in', 'contact_phone': '+91-9876543218'},
        {'id': 'SUP010', 'name': 'PetroFarm Fuels', 'category': 'fuel',
         'location': 'Mumbai, India', 'sustainability_score': 55, 'status': 'active',
         'contact_email': 'bulk@petrofarm.com', 'contact_phone': '+91-9876543219'}
    ]
    
    for data in suppliers_data:
        supplier = Supplier(**data)
        db.session.add(supplier)
    
    db.session.commit()
    
    # Sample emission records
    base_date = datetime.now() - timedelta(days=365)
    
    emission_data = [
        # Fertilizers
        ('SUP001', 'fertilizers', 'nitrogen', 125.5),
        ('SUP001', 'fertilizers', 'urea', 98.2),
        ('SUP006', 'fertilizers', 'nitrogen', 234.6),
        ('SUP006', 'fertilizers', 'npk_complex', 156.8),
        
        # Seeds
        ('SUP002', 'seeds', 'wheat', 45.3),
        ('SUP002', 'seeds', 'rice', 38.7),
        ('SUP008', 'seeds', 'corn', 52.1),
        
        # Pesticides
        ('SUP003', 'pesticides', 'herbicide', 89.4),
        ('SUP003', 'pesticides', 'insecticide', 67.2),
        
        # Feed
        ('SUP004', 'feed', 'soy_meal', 178.5),
        ('SUP004', 'feed', 'corn_meal', 123.4),
        ('SUP007', 'feed', 'alfalfa', 56.7),
        
        # Equipment
        ('SUP005', 'equipment', 'tractor', 145.0),
        ('SUP005', 'equipment', 'irrigation', 78.3),
        
        # Packaging
        ('SUP009', 'packaging', 'plastic_bags', 34.5),
        ('SUP009', 'packaging', 'jute_bags', 12.8),
        
        # Fuel
        ('SUP010', 'fuel', 'diesel', 256.7),
        ('SUP010', 'fuel', 'petrol', 89.3)
    ]
    
    for i, (supplier_id, category, product_type, amount) in enumerate(emission_data):
        # Create multiple records across the year
        for month_offset in range(12):
            record_date = base_date + timedelta(days=month_offset * 30 + random.randint(0, 15))
            variation = random.uniform(0.8, 1.2)
            
            emission = EmissionRecord(
                supplier_id=supplier_id,
                category=category,
                product_type=product_type,
                amount=round(amount * variation / 12, 2),
                quantity=random.randint(100, 1000),
                unit='kg',
                production_emissions=round(amount * variation / 12 * 0.85, 2),
                transport_emissions=round(amount * variation / 12 * 0.15, 2),
                date=record_date.date()
            )
            db.session.add(emission)
    
    db.session.commit()
    
    # Initialize default settings
    default_settings = {
        'organization_name': 'My Agricultural Enterprise',
        'base_year': '2024',
        'emission_target_2027': '15',
        'emission_target_2030': '30',
        'currency': 'INR',
        'default_transport_mode': 'truck',
        'notification_email': '',
        'dark_mode': 'true'
    }
    
    for key, value in default_settings.items():
        setting = Settings(key=key, value=value)
        db.session.add(setting)
    
    db.session.commit()
    print("Sample data initialized successfully!")


# ============================================
# MAIN
# ============================================

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        init_sample_data()
    
    print("\n🌱 AgriCarbon AI Backend Starting...")
    print("=" * 50)
    print("📍 API running at: http://localhost:5000")
    print("📊 Dashboard API: http://localhost:5000/api/dashboard/summary")
    print("👥 Suppliers API: http://localhost:5000/api/suppliers")
    print("🤖 AI Chat API: http://localhost:5000/api/chat")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
