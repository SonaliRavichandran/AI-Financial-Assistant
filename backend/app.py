from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from database import db  # import db here without circular import


app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///users.db'
app.config['JWT_SECRET_KEY'] = 'your-secret-key'

CORS(app)
db.init_app(app)  # initialize db with app here
jwt = JWTManager(app)

from auth import auth_bp
from analysis import analysis_bp

app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(analysis_bp, url_prefix='/api')


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
