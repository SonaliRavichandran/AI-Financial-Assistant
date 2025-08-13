from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import pandas as pd
from datetime import datetime, timedelta

analysis_bp = Blueprint('analyze', __name__)

@analysis_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400

    file = request.files['file']
    try:
        df = pd.read_csv(file)

        # Validate expected columns
        if not {'date', 'amount', 'description'}.issubset(df.columns):
            return jsonify({'error': 'CSV must contain date, amount, description columns'}), 400

        # Parse date column
        df['date'] = pd.to_datetime(df['date'], errors='coerce')
        df = df.dropna(subset=['date', 'amount'])  # Drop rows with missing values

        df['amount'] = df['amount'].astype(float)
        df['month'] = df['date'].dt.to_period('M').astype(str)
        df['day'] = df['date'].dt.date

        now = datetime.now()
        this_month = now.strftime('%Y-%m')
        next_7_days = now + timedelta(days=7)

        # Prediction (basic): average daily spend * days in month
        daily_avg = df.groupby('day')['amount'].sum().mean()
        predicted_this_month = daily_avg * 30
        predicted_next_week = daily_avg * 7

        # Unusual expenses (e.g., top 5 highest)
        unusual_expenses = df[df['amount'] > df['amount'].quantile(0.95)].nlargest(5, 'amount')[['date', 'description', 'amount']]
        unusual = unusual_expenses.to_dict(orient='records')

        # Budget suggestions per category
        df['category'] = df['description'].str.extract(r'(\w+)', expand=False).fillna('Other')
        cat_sum = df.groupby('category')['amount'].sum().reset_index()
        cat_sum['suggested_budget'] = cat_sum['amount'] * 0.9  # Just an example
        budget_suggestions = cat_sum.to_dict(orient='records')

        # Monthly expense summary
        month_sum = df.groupby('month')['amount'].sum().reset_index()
        month_summary = month_sum.to_dict(orient='records')

        # Spending by category
        cat_summary = df.groupby('category')['amount'].sum().reset_index()
        summary_by_category = cat_summary.to_dict(orient='records')

        return jsonify({
            'predicted_this_month': predicted_this_month,
            'predicted_next_week': predicted_next_week,
            'unusual_expenses': unusual,
            'budget_suggestions': budget_suggestions,
            'monthly_expense_summary': month_summary,
            'summary_by_category': summary_by_category
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500
