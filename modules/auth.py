from flask import Blueprint, render_template, redirect, url_for, flash, request
from flask_login import login_user, logout_user, login_required, current_user
from modules.database import db
from modules.models import User
from app import bcrypt
import re

auth_bp = Blueprint('auth', __name__, url_prefix='/auth')

@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('library.dashboard'))
    
    if request.method == 'POST':
        email = request.form.get('email')
        username = request.form.get('username')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')
        
        # Validaciones
        errors = []
        
        if not email or '@' not in email:
            errors.append('Email inválido')
        
        if not username or len(username) < 3:
            errors.append('Nombre de usuario debe tener al menos 3 caracteres')
        
        if not password or len(password) < 6:
            errors.append('Contraseña debe tener al menos 6 caracteres')
        
        if password != confirm_password:
            errors.append('Las contraseñas no coinciden')
        
        # Verificar si el usuario ya existe
        if User.query.filter_by(email=email).first():
            errors.append('El email ya está registrado')
        
        if User.query.filter_by(username=username).first():
            errors.append('El nombre de usuario ya está en uso')
        
        if errors:
            for error in errors:
                flash(error, 'error')
            return render_template('auth/register.html')
        
        # Crear nuevo usuario
        password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
        new_user = User(email=email, username=username, password_hash=password_hash)
        
        db.session.add(new_user)
        db.session.commit()
        
        flash('Registro exitoso. ¡Bienvenido a Seshat!', 'success')
        login_user(new_user)
        return redirect(url_for('library.dashboard'))
    
    return render_template('auth/register.html')

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('library.dashboard'))
    
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        
        user = User.query.filter_by(email=email).first()
        
        if user and bcrypt.check_password_hash(user.password_hash, password):
            login_user(user)
            flash('¡Bienvenido de nuevo!', 'success')
            return redirect(url_for('library.dashboard'))
        else:
            flash('Email o contraseña incorrectos', 'error')
    
    return render_template('auth/login.html')

@auth_bp.route('/logout')
@login_required
def logout():
    logout_user()
    flash('Sesión cerrada exitosamente', 'info')
    return redirect(url_for('index'))