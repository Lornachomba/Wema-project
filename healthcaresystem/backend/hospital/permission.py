
# from rest_framework.permissions import BasePermission


# class IsAdmin(BasePermission):
#     def has_permission(self, request, view):
#         return (
#             request.user.is_authenticated
#             and (
#                 request.user.is_staff
#                 or request.user.is_superuser
#             )
#         )


# class IsPatient(BasePermission):
#     def has_permission(self, request, view):
#         return (
#             request.user.is_authenticated
#             and hasattr(request.user, 'patient_profile')
#         )


# class IsDoctor(BasePermission):
#     def has_permission(self, request, view):
#         return (
#             request.user.is_authenticated
#             and hasattr(request.user, 'doctor_profile')
#         )


# class IsPatientOrAdmin(BasePermission):
#     def has_permission(self, request, view):
#         user = request.user

#         return (
#             user.is_authenticated
#             and (
#                 user.is_staff
#                 or user.is_superuser
#                 or hasattr(user, 'patient_profile')
#             )
#         )


# class IsDoctorOrAdmin(BasePermission):
#     def has_permission(self, request, view):
#         user = request.user

#         return (
#             user.is_authenticated
#             and (
#                 user.is_staff
#                 or user.is_superuser
#                 or hasattr(user, 'doctor_profile')
#             )
#         )
