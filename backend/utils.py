import numpy as np

# Simple keyword-based categorization
def categorize_expense(description):
    description = description.lower()

    if any(word in description for word in ['grocery', 'supermarket', 'mart']):
        return 'Groceries'
    elif any(word in description for word in ['uber', 'taxi', 'bus', 'transport']):
        return 'Transportation'
    elif any(word in description for word in ['restaurant', 'cafe', 'food', 'dining']):
        return 'Dining'
    elif any(word in description for word in ['movie', 'netflix', 'spotify', 'entertainment']):
        return 'Entertainment'
    elif any(word in description for word in ['rent', 'mortgage']):
        return 'Housing'
    elif any(word in description for word in ['gym', 'fitness', 'health']):
        return 'Health & Fitness'
    elif any(word in description for word in ['electricity', 'water', 'internet', 'bill']):
        return 'Utilities'
    elif any(word in description for word in ['shopping', 'clothes', 'apparel']):
        return 'Shopping'
    else:
        return 'Other'

# Detect expenses significantly higher than the average
def detect_unusual_expenses(df):
    if df.empty:
        return []

    mean = df['amount'].mean()
    std = df['amount'].std()
    threshold = mean + 2 * std

    unusual = df[df['amount'] > threshold]

    return unusual[['date', 'description', 'amount']].head(10).to_dict(orient='records')

# Suggest budget based on average past spending in each category
def suggest_budget(df):
    if df.empty or 'category' not in df.columns:
        return []

    category_avg = df.groupby('category')['amount'].mean().reset_index()
    category_avg['suggested_budget'] = category_avg['amount'] * 1.2  # 20% buffer

    return category_avg[['category', 'suggested_budget']].to_dict(orient='records')
