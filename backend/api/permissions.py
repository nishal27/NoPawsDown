from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission: Admin can do everything, others can only read
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated and request.user.is_admin()


class IsStaffOrReadOnly(permissions.BasePermission):
    """
    Custom permission: Staff and Admin can do everything, others can only read
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated and request.user.is_staff_role()


class IsOwnerOrStaff(permissions.BasePermission):
    """
    Custom permission: Only owner or staff can edit
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        
        if hasattr(obj, 'created_by'):
            return obj.created_by == request.user or request.user.is_staff_role()
        
        if hasattr(obj, 'user'):
            return obj.user == request.user or request.user.is_staff_role()
        
        return False

