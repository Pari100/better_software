from flask import Flask, request, jsonify
from flask_cors import CORS
from database import db, init_db
from models import Project, Task, TaskComment, TaskDependency, TaskTemplate, Notification
from datetime import datetime
from sqlalchemy import desc
import os
import json

app = Flask(__name__)
db_path = os.path.join(os.path.dirname(__file__), '_projects.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)
CORS(app)


# Validation helpers
def validate_required_field(data, field_name, max_length=None):
    """Validate that a required field exists and meets constraints.
    
    Args:
        data: Request data dictionary
        field_name: Name of the field to validate
        max_length: Optional maximum length for string fields
        
    Returns:
        Tuple of (error_response, status_code) if validation fails, None otherwise
    """
    value = data.get(field_name)
    
    if not value:
        return jsonify({
            'message': f'{field_name} is required',
            'field': field_name
        }), 400
    
    if max_length and isinstance(value, str) and len(value) > max_length:
        return jsonify({
            'message': f'{field_name} must be less than {max_length} characters',
            'field': field_name
        }), 400
    
    return None


@app.route('/api/projects', methods=['GET'])
def list_projects():
    projects = Project.query.order_by(desc(Project.created_at)).all()
    return jsonify([p.to_dict() for p in projects])


@app.route('/api/projects/<int:id>', methods=['GET'])
def get_project(id):
    project = Project.query.get_or_404(id)
    return jsonify(project.to_dict(include_tasks=True))


@app.route('/api/projects', methods=['POST'])
def create_project():
    data = request.json
    
    # Validate required fields
    validation_error = validate_required_field(data, 'name', max_length=255)
    if validation_error:
        return validation_error
    
    project = Project(
        name=data['name'],
        description=data.get('description'),
        status=data.get('status', 'active'),
        color=data.get('color', 'blue'),
        icon=data.get('icon', 'folder')
    )
    
    db.session.add(project)
    db.session.commit()
    
    return jsonify(project.to_dict()), 201


@app.route('/api/projects/<int:id>', methods=['PATCH'])
def update_project(id):
    project = Project.query.get_or_404(id)
    data = request.json
    
    if 'name' in data:
        project.name = data['name']
    if 'description' in data:
        project.description = data['description']
    if 'status' in data:
        project.status = data['status']
    if 'color' in data:
        project.color = data['color']
    if 'icon' in data:
        project.icon = data['icon']
    
    db.session.commit()
    
    return jsonify(project.to_dict())


@app.route('/api/projects/<int:id>', methods=['DELETE'])
def delete_project(id):
    project = Project.query.get_or_404(id)
    Task.query.filter_by(project_id=id).delete()
    db.session.delete(project)
    db.session.commit()
    
    return '', 204


@app.route('/api/projects/<int:project_id>/tasks', methods=['POST'])
def create_task(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.json
    
    # Validate required fields
    validation_error = validate_required_field(data, 'title', max_length=255)
    if validation_error:
        return validation_error
    
    due_date = None
    if data.get('dueDate'):
        try:
            due_date = datetime.fromisoformat(data['dueDate'].replace('Z', '+00:00'))
        except:
            pass
    
    task = Task(
        project_id=project_id,
        title=data['title'],
        is_completed=data.get('is_completed', False),
        priority=data.get('priority', 'medium'),
        due_date=due_date,
        status=data.get('status', 'todo')
    )
    
    db.session.add(task)
    db.session.commit()
    
    return jsonify(task.to_dict()), 201


@app.route('/api/tasks/<int:id>', methods=['PATCH'])
def update_task(id):
    task = Task.query.get_or_404(id)
    data = request.json
    
    if 'title' in data:
        task.title = data['title']
    if 'is_completed' in data:
        task.is_completed = data['is_completed']
    if 'isCompleted' in data:
        task.is_completed = data['isCompleted']
    if 'priority' in data:
        task.priority = data['priority']
    if 'status' in data:
        task.status = data['status']
    if 'dueDate' in data:
        if data['dueDate']:
            try:
                task.due_date = datetime.fromisoformat(data['dueDate'].replace('Z', '+00:00'))
            except:
                task.due_date = None
        else:
            task.due_date = None
    
    db.session.commit()
    
    return jsonify(task.to_dict())


@app.route('/api/tasks/<int:id>', methods=['DELETE'])
def delete_task(id):
    task = Task.query.get_or_404(id)
    db.session.delete(task)
    db.session.commit()
    
    return '', 204


@app.route('/api/tasks/<int:task_id>/comments', methods=['POST'])
def add_task_comment(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json
    
    # Validate required fields
    validation_error = validate_required_field(data, 'content')
    if validation_error:
        return validation_error
    
    comment = TaskComment(
        task_id=task_id,
        user_name=data.get('userName', 'Anonymous'),
        content=data['content']
    )
    
    db.session.add(comment)
    db.session.commit()
    
    return jsonify(comment.to_dict()), 201


@app.route('/api/tasks/<int:task_id>/comments', methods=['GET'])
def get_task_comments(task_id):
    task = Task.query.get_or_404(task_id)
    comments = TaskComment.query.filter_by(task_id=task_id).order_by(desc(TaskComment.created_at)).all()
    return jsonify([c.to_dict() for c in comments])


@app.route('/api/tasks/<int:task_id>/dependencies', methods=['POST'])
def add_task_dependency(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json
    
    depends_on_id = data.get('dependsOnId')
    
    if not depends_on_id:
        return jsonify({'message': 'dependsOnId is required', 'field': 'dependsOnId'}), 400
    
    depends_on = Task.query.get_or_404(depends_on_id)
    
    dependency = TaskDependency(
        task_id=task_id,
        depends_on_id=depends_on_id
    )
    
    db.session.add(dependency)
    db.session.commit()
    
    return jsonify(dependency.to_dict()), 201


@app.route('/api/tasks/<int:task_id>/dependencies', methods=['GET'])
def get_task_dependencies(task_id):
    task = Task.query.get_or_404(task_id)
    dependencies = TaskDependency.query.filter_by(task_id=task_id).all()
    return jsonify([d.to_dict() for d in dependencies])


@app.route('/api/projects/<int:project_id>/templates', methods=['POST'])
def create_task_template(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.json
    
    # Validate required fields
    validation_error = validate_required_field(data, 'name', max_length=255)
    if validation_error:
        return validation_error
    
    template = TaskTemplate(
        project_id=project_id,
        name=data['name'],
        description=data.get('description'),
        template_tasks=json.dumps(data.get('templateTasks', []))
    )
    
    db.session.add(template)
    db.session.commit()
    
    return jsonify(template.to_dict()), 201


@app.route('/api/projects/<int:project_id>/templates', methods=['GET'])
def get_project_templates(project_id):
    project = Project.query.get_or_404(project_id)
    templates = TaskTemplate.query.filter_by(project_id=project_id).order_by(desc(TaskTemplate.created_at)).all()
    return jsonify([t.to_dict() for t in templates])


@app.route('/api/templates/<int:template_id>/apply', methods=['POST'])
def apply_task_template(template_id):
    template = TaskTemplate.query.get_or_404(template_id)
    data = request.json
    
    project_id = template.project_id
    template_data = json.loads(template.template_tasks) if template.template_tasks else []
    
    created_tasks = []
    for task_data in template_data:
        task = Task(
            project_id=project_id,
            title=task_data.get('title', 'Unnamed Task'),
            priority=task_data.get('priority', 'medium'),
            is_completed=False
        )
        db.session.add(task)
        db.session.flush()
        created_tasks.append(task.to_dict())
    
    db.session.commit()
    
    return jsonify({'message': 'Template applied successfully', 'tasks': created_tasks}), 201


@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    user_name = request.args.get('userName', 'user')
    notifications = Notification.query.filter_by(user_name=user_name).order_by(desc(Notification.created_at)).all()
    return jsonify([n.to_dict() for n in notifications])


@app.route('/api/notifications/<int:notification_id>', methods=['PATCH'])
def mark_notification_read(notification_id):
    notification = Notification.query.get_or_404(notification_id)
    notification.is_read = True
    db.session.commit()
    
    return jsonify(notification.to_dict())


@app.route('/api/notifications', methods=['POST'])
def create_notification():
    data = request.json
    
    # Validate required fields
    validation_error = validate_required_field(data, 'message')
    if validation_error:
        return validation_error
    
    notification = Notification(
        user_name=data.get('userName', 'user'),
        task_id=data.get('taskId'),
        project_id=data.get('projectId'),
        type=data.get('type', 'info'),
        message=data['message']
    )
    
    db.session.add(notification)
    db.session.commit()
    
    return jsonify(notification.to_dict()), 201


@app.errorhandler(404)
def not_found(e):
    return jsonify({'message': 'Not found'}), 404


@app.errorhandler(500)
def server_error(e):
    return jsonify({'message': 'Internal Server Error'}), 500


def seed_database():
    if Project.query.first() is None:
        p1 = Project(
            name="Website Redesign",
            description="Overhaul the company homepage and product pages.",
            status="active"
        )
        db.session.add(p1)
        db.session.commit()
        
        t1 = Task(project_id=p1.id, title="Draft new copy", is_completed=True)
        t2 = Task(project_id=p1.id, title="Design hero section mockups", is_completed=False)
        
        db.session.add(t1)
        db.session.add(t2)
        
        p2 = Project(
            name="Q1 Marketing Campaign",
            description="Social media and email blast for new features.",
            status="active"
        )
        db.session.add(p2)
        db.session.commit()
        
        t3 = Task(project_id=p2.id, title="Prepare email template", is_completed=False)
        db.session.add(t3)
        db.session.commit()


if __name__ == '__main__':
    with app.app_context():
        init_db()
        seed_database()
    
    app.run(debug=True, host='0.0.0.0', port=5000)
