from modules.database import db
from flask_login import UserMixin
from datetime import datetime

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relaciones
    items = db.relationship('LibraryItem', backref='owner', lazy=True, cascade='all, delete-orphan')

class LibraryItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    item_type = db.Column(db.String(20), nullable=False)  # 'book', 'movie', 'series', 'music'
    creator = db.Column(db.String(200))  # autor, director, creador, artista
    tags = db.Column(db.String(500))  # etiquetas separadas por comas
    year = db.Column(db.Integer)
    rating = db.Column(db.Integer)  # 1-5
    status = db.Column(db.String(20))  # 'iniciado', 'pendiente', 'terminado'
    seasons = db.Column(db.Integer)  # solo para series
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Clave foránea
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    def get_tags_list(self):
        if self.tags:
            return [tag.strip() for tag in self.tags.split(',')]
        return []