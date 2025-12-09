// Funciones específicas para la gestión de biblioteca

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidades de la biblioteca
    initLibraryFeatures();
    
    // Configurar filtros y búsqueda
    initFilters();
    
    // Configurar eventos para elementos de la biblioteca
    setupLibraryEvents();
});

function initLibraryFeatures() {
    // Configurar rating con estrellas interactivas
    setupStarRatings();
    
    // Configurar etiquetas interactivas
    setupInteractiveTags();
    
    // Configurar tooltips para estados
    setupStatusTooltips();
}

function setupStarRatings() {
    // Hacer las estrellas de rating interactivas en formularios
    const ratingContainers = document.querySelectorAll('.rating-container');
    
    ratingContainers.forEach(container => {
        const stars = container.querySelectorAll('.star');
        const hiddenInput = container.querySelector('input[type="hidden"]');
        
        stars.forEach(star => {
            star.addEventListener('click', function() {
                const value = this.getAttribute('data-value');
                
                // Actualizar input oculto
                if (hiddenInput) {
                    hiddenInput.value = value;
                }
                
                // Actualizar visualización de estrellas
                stars.forEach(s => {
                    const starValue = s.getAttribute('data-value');
                    if (starValue <= value) {
                        s.classList.add('active');
                        s.innerHTML = '★';
                    } else {
                        s.classList.remove('active');
                        s.innerHTML = '☆';
                    }
                });
            });
            
            star.addEventListener('mouseover', function() {
                const value = this.getAttribute('data-value');
                stars.forEach(s => {
                    const starValue = s.getAttribute('data-value');
                    if (starValue <= value) {
                        s.classList.add('hover');
                    } else {
                        s.classList.remove('hover');
                    }
                });
            });
            
            star.addEventListener('mouseout', function() {
                stars.forEach(s => s.classList.remove('hover'));
            });
        });
    });
}

function setupInteractiveTags() {
    // Hacer las etiquetas clickables para filtrar
    const tags = document.querySelectorAll('.tag');
    
    tags.forEach(tag => {
        tag.addEventListener('click', function() {
            const tagText = this.textContent.trim();
            filterByTag(tagText);
        });
    });
    
    // Autocompletado para input de etiquetas
    const tagsInput = document.getElementById('tags');
    if (tagsInput) {
        setupTagsAutocomplete(tagsInput);
    }
}

function setupTagsAutocomplete(input) {
    const popularTags = [
        '#fantasía', '#romance', '#aventura', '#ciencia-ficción', '#terror',
        '#misterio', '#histórico', '#biografía', '#autoayuda', '#drama',
        '#comedia', '#acción', '#thriller', '#documental', '#animación',
        '#musical', '#rock', '#pop', '#jazz', '#clásica', '#indie'
    ];
    
    let currentFocus = -1;
    
    input.addEventListener('input', function() {
        const val = this.value;
        closeAllLists();
        
        if (!val) return;
        
        currentFocus = -1;
        
        // Crear contenedor de sugerencias
        const list = document.createElement('div');
        list.setAttribute('id', this.id + '-autocomplete-list');
        list.setAttribute('class', 'autocomplete-items');
        this.parentNode.appendChild(list);
        
        // Filtrar sugerencias
        const suggestions = popularTags.filter(tag => 
            tag.toLowerCase().includes(val.toLowerCase())
        );
        
        // Crear elementos de sugerencia
        suggestions.forEach(tag => {
            const item = document.createElement('div');
            item.innerHTML = `<strong>${tag.substr(0, val.length)}</strong>${tag.substr(val.length)}`;
            item.innerHTML += `<input type='hidden' value='${tag}'>`;
            
            item.addEventListener('click', function() {
                insertTag(input, this.getElementsByTagName('input')[0].value);
                closeAllLists();
            });
            
            list.appendChild(item);
        });
    });
    
    input.addEventListener('keydown', function(e) {
        let x = document.getElementById(this.id + '-autocomplete-list');
        if (x) x = x.getElementsByTagName('div');
        
        if (e.keyCode == 40) { // Flecha abajo
            currentFocus++;
            addActive(x);
        } else if (e.keyCode == 38) { // Flecha arriba
            currentFocus--;
            addActive(x);
        } else if (e.keyCode == 13) { // Enter
            e.preventDefault();
            if (currentFocus > -1) {
                if (x) x[currentFocus].click();
            }
        }
    });
    
    function addActive(x) {
        if (!x) return false;
        removeActive(x);
        if (currentFocus >= x.length) currentFocus = 0;
        if (currentFocus < 0) currentFocus = (x.length - 1);
        x[currentFocus].classList.add('autocomplete-active');
    }
    
    function removeActive(x) {
        for (let i = 0; i < x.length; i++) {
            x[i].classList.remove('autocomplete-active');
        }
    }
    
    function closeAllLists(elmnt) {
        const items = document.getElementsByClassName('autocomplete-items');
        for (let i = 0; i < items.length; i++) {
            if (elmnt != items[i] && elmnt != input) {
                items[i].parentNode.removeChild(items[i]);
            }
        }
    }
    
    function insertTag(input, tag) {
        const currentTags = input.value.split(',').map(t => t.trim()).filter(t => t);
        
        if (!currentTags.includes(tag)) {
            if (currentTags.length > 0) {
                input.value = currentTags.join(', ') + ', ' + tag;
            } else {
                input.value = tag;
            }
        }
        
        input.focus();
    }
    
    document.addEventListener('click', function(e) {
        closeAllLists(e.target);
    });
}

function setupStatusTooltips() {
    // Agregar tooltips descriptivos a los estados
    const statusElements = document.querySelectorAll('.status-indicator');
    
    statusElements.forEach(element => {
        const status = element.textContent.toLowerCase().trim();
        let description = '';
        
        switch(status) {
            case 'pendiente':
                description = 'Aún no has comenzado este elemento';
                break;
            case 'iniciado':
                description = 'Has comenzado pero no terminado';
                break;
            case 'terminado':
                description = 'Completado satisfactoriamente';
                break;
            case 'abandonado':
                description = 'Decidiste no continuar';
                break;
        }
        
        if (description) {
            element.setAttribute('data-tooltip', description);
        }
    });
}

function initFilters() {
    // Configurar filtros de biblioteca
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.querySelector('#search-items');
    
    if (filterButtons.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                applyFilter(filter);
                
                // Actualizar botón activo
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            searchItems(searchTerm);
        });
    }
}

function applyFilter(filter) {
    const items = document.querySelectorAll('.item-card');
    
    items.forEach(item => {
        if (filter === 'all') {
            item.style.display = 'block';
        } else {
            if (item.classList.contains(filter)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        }
    });
}

function searchItems(searchTerm) {
    const items = document.querySelectorAll('.item-card');
    
    items.forEach(item => {
        const title = item.querySelector('.item-title').textContent.toLowerCase();
        const creator = item.querySelector('.item-creator')?.textContent.toLowerCase() || '';
        const tags = item.querySelector('.item-tags')?.textContent.toLowerCase() || '';
        
        if (title.includes(searchTerm) || 
            creator.includes(searchTerm) || 
            tags.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function filterByTag(tag) {
    const searchInput = document.querySelector('#search-items');
    if (searchInput) {
        searchInput.value = tag;
        searchInput.dispatchEvent(new Event('input'));
    }
}

function setupLibraryEvents() {
    // Configurar eventos para elementos interactivos
    setupItemActions();
    setupSorting();
}

function setupItemActions() {
    // Configurar acciones como editar, eliminar, cambiar estado
    const editButtons = document.querySelectorAll('.edit-item');
    const deleteButtons = document.querySelectorAll('.delete-item');
    const statusButtons = document.querySelectorAll('.change-status');
    
    editButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const itemId = this.getAttribute('data-item-id');
            editItem(itemId);
        });
    });
    
    deleteButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const itemId = this.getAttribute('data-item-id');
            if (confirm('¿Estás seguro de eliminar este elemento?')) {
                deleteItem(itemId);
            }
        });
    });
    
    statusButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const itemId = this.getAttribute('data-item-id');
            const currentStatus = this.getAttribute('data-current-status');
            changeStatus(itemId, currentStatus);
        });
    });
}

function editItem(itemId) {
    // Redirigir a página de edición
    window.location.href = `/library/edit/${itemId}`;
}

function deleteItem(itemId) {
    // Enviar solicitud DELETE
    fetch(`/library/delete/${itemId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    })
    .then(response => {
        if (response.ok) {
            window.location.reload();
        } else {
            alert('Error al eliminar el elemento');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error al eliminar el elemento');
    });
}

function changeStatus(itemId, currentStatus) {
    // Mostrar modal para cambiar estado
    const newStatus = prompt(
        'Nuevo estado:\n1. pendiente\n2. iniciado\n3. terminado\n4. abandonado',
        currentStatus
    );
    
    if (newStatus && ['pendiente', 'iniciado', 'terminado', 'abandonado'].includes(newStatus)) {
        fetch(`/library/status/${itemId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: newStatus })
        })
        .then(response => {
            if (response.ok) {
                window.location.reload();
            } else {
                alert('Error al cambiar el estado');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al cambiar el estado');
        });
    }
}

function setupSorting() {
    // Configurar ordenamiento de elementos
    const sortSelect = document.querySelector('#sort-items');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const sortBy = this.value;
            sortItems(sortBy);
        });
    }
}

function sortItems(sortBy) {
    const container = document.querySelector('.items-grid');
    const items = Array.from(container.querySelectorAll('.item-card'));
    
    items.sort((a, b) => {
        let aValue, bValue;
        
        switch(sortBy) {
            case 'title':
                aValue = a.querySelector('.item-title').textContent.toLowerCase();
                bValue = b.querySelector('.item-title').textContent.toLowerCase();
                return aValue.localeCompare(bValue);
                
            case 'year':
                aValue = parseInt(a.querySelector('.year')?.textContent || '0');
                bValue = parseInt(b.querySelector('.year')?.textContent || '0');
                return bValue - aValue; // Más reciente primero
                
            case 'rating':
                aValue = parseInt(a.querySelector('.rating')?.getAttribute('data-value') || '0');
                bValue = parseInt(b.querySelector('.rating')?.getAttribute('data-value') || '0');
                return bValue - aValue; // Mayor rating primero
                
            case 'date-added':
                aValue = new Date(a.getAttribute('data-date-added') || 0);
                bValue = new Date(b.getAttribute('data-date-added') || 0);
                return bValue - aValue; // Más reciente primero
                
            default:
                return 0;
        }
    });
    
    // Reordenar elementos en el contenedor
    items.forEach(item => container.appendChild(item));
}

// Función para exportar biblioteca
function exportLibrary() {
    fetch('/library/export')
        .then(response => response.json())
        .then(data => {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `seshat-library-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al exportar la biblioteca');
        });
}

// Función para importar biblioteca
function importLibrary() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function() {
            try {
                const data = JSON.parse(reader.result);
                
                if (confirm(`¿Importar ${data.length} elementos a tu biblioteca?`)) {
                    fetch('/library/import', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(data)
                    })
                    .then(response => {
                        if (response.ok) {
                            window.location.reload();
                        } else {
                            alert('Error al importar la biblioteca');
                        }
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        alert('Error al importar la biblioteca');
                    });
                }
            } catch (error) {
                alert('Archivo JSON inválido');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}