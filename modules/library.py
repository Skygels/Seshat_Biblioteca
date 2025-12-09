from flask import Blueprint, render_template, request, redirect, url_for, flash, jsonify
from flask_login import login_required, current_user
from modules.database import db
from modules.models import LibraryItem

library_bp = Blueprint('library', __name__, url_prefix='/library')

@library_bp.route('/dashboard')
@login_required
def dashboard():
    # Obtener todos los items del usuario
    items = LibraryItem.query.filter_by(user_id=current_user.id).order_by(LibraryItem.created_at.desc()).all()
    
    # Separar por categorías
    books = [item for item in items if item.item_type == 'book']
    movies = [item for item in items if item.item_type == 'movie']
    series = [item for item in items if item.item_type == 'series']
    music = [item for item in items if item.item_type == 'music']
    
    return render_template('library/dashboard.html', 
                         items=items,
                         books=books,
                         movies=movies,
                         series=series,
                         music=music)

@library_bp.route('/add', methods=['GET', 'POST'])
@login_required
def add_item():
    if request.method == 'POST':
        item_type = request.form.get('item_type')
        title = request.form.get('title')
        creator = request.form.get('creator')
        tags = request.form.get('tags')
        year = request.form.get('year')
        rating = request.form.get('rating')
        status = request.form.get('status')
        seasons = request.form.get('seasons')
        
        # Validaciones básicas
        if not title or not item_type:
            flash('Título y tipo son requeridos', 'error')
            return render_template('library/add_item.html')
        
        # Crear nuevo item
        new_item = LibraryItem(
            title=title,
            item_type=item_type,
            creator=creator,
            tags=tags,
            year=int(year) if year else None,
            rating=int(rating) if rating else None,
            status=status,
            seasons=int(seasons) if seasons and item_type == 'series' else None,
            user_id=current_user.id
        )
        
        db.session.add(new_item)
        db.session.commit()
        
        flash(f'{title} agregado a tu biblioteca!', 'success')
        return redirect(url_for('library.dashboard'))
    
    return render_template('library/add_item.html')

@library_bp.route('/category/<category>')
@login_required
def category_view(category):
    valid_categories = ['books', 'movies', 'series', 'music']
    
    if category not in valid_categories:
        return redirect(url_for('library.dashboard'))
    
    # Mapear nombres de categoría a tipos de item
    type_map = {
        'books': 'book',
        'movies': 'movie',
        'series': 'series',
        'music': 'music'
    }
    
    items = LibraryItem.query.filter_by(
        user_id=current_user.id,
        item_type=type_map[category]
    ).order_by(LibraryItem.created_at.desc()).all()
    
    return render_template('library/categories.html', 
                         items=items, 
                         category=category.capitalize(),
                         item_type=type_map[category])

@library_bp.route('/delete/<int:item_id>', methods=['POST'])
@login_required
def delete_item(item_id):
    item = LibraryItem.query.get_or_404(item_id)
    
    # Verificar que el item pertenece al usuario actual
    if item.user_id != current_user.id:
        flash('No tienes permiso para eliminar este item', 'error')
        return redirect(url_for('library.dashboard'))
    
    db.session.delete(item)
    db.session.commit()
    
    flash('Item eliminado exitosamente', 'success')
    return redirect(url_for('library.dashboard'))