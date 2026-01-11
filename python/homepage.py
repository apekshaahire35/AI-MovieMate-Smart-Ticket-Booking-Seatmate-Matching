from flask import Flask, render_template, session, redirect, url_for, request, jsonify
from flask_login import LoginManager, UserMixin, login_user, login_required, current_user, logout_user
from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField, SubmitField
from wtforms.validators import DataRequired
from pymongo import MongoClient
from bson.objectid import ObjectId

app = Flask(__name__, template_folder="../html")
app.secret_key = 'your_secure_secret_key'  # Change to a secure key in production

# MongoDB connection
client = MongoClient('mongodb://localhost:27017/')
db = client['moviemate_db']  # Replace with your database name
users_collection = db['users']  # Replace with your collection name

# Flask-Login setup
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

class User(UserMixin):
    def __init__(self, id, first_name, last_name, email):
        self.id = id
        self.first_name = first_name
        self.last_name = last_name
        self.email = email

    @property
    def username(self):
        return f"{self.first_name} {self.last_name}" if self.first_name and self.last_name else "Guest"

@login_manager.user_loader
def load_user(user_id):
    user_data = users_collection.find_one({"_id": ObjectId(user_id)})
    if user_data:
        return User(str(user_data['_id']), user_data['firstName'], user_data['lastName'], user_data['email'])
    return None

# Login form
class LoginForm(FlaskForm):
    email = StringField('Email', validators=[DataRequired()])
    password = PasswordField('Password', validators=[DataRequired()])
    submit = SubmitField('Login')

@app.route('/login', methods=['GET', 'POST'])
def login():
    form = LoginForm()
    if form.validate_on_submit():
        user_data = users_collection.find_one({"email": form.email.data, "password": form.password.data})
        if user_data:
            user = User(str(user_data['_id']), user_data['firstName'], user_data['lastName'], user_data['email'])
            login_user(user)
            return redirect(url_for('homepage'))
    return render_template('login.html', form=form)  # Assume login.html exists with form rendering

@app.route('/logout')
def logout():
    logout_user()
    return redirect(url_for('login'))

@app.route('/')
def homepage():
    if current_user.is_authenticated:
        username = current_user.username
        email = current_user.email
    else:
        username = 'Guest'
        email = ''
    return render_template('homepage.html', username=username, email=email)

@app.route('/api/update_profile', methods=['POST'])
@login_required
def update_profile():
    data = request.json
    users_collection.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": {"firstName": data.get('name').split()[0], "lastName": data.get('name').split()[1] if len(data.get('name').split()) > 1 else "", "email": data.get('email', current_user.email)}}
    )
    current_user.first_name = data.get('name').split()[0]
    current_user.last_name = data.get('name').split()[1] if len(data.get('name').split()) > 1 else ""
    current_user.email = data.get('email', current_user.email)
    return jsonify({'success': True})

@app.route('/settings')
@login_required
def settings():
    return "Settings Page - Implement your settings form here"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5005, debug=True)