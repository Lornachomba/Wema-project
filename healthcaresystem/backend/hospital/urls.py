
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    DoctorViewSet,
    PatientViewSet,
    BookingViewSet,
    AppointmentViewSet,
    PrescriptionViewSet,
    PaymentViewSet,
    FeedbackViewSet,
    register_user,
    login_user,
    register_doctor,
    verify_account
)

router = DefaultRouter()

router.register('doctors', DoctorViewSet)
router.register('patients', PatientViewSet)
router.register('bookings', BookingViewSet)
router.register('appointments', AppointmentViewSet)
router.register('prescriptions', PrescriptionViewSet)
router.register('payments', PaymentViewSet)
router.register('feedback', FeedbackViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('register/', register_user, name='register'),
    path('verify-account/', verify_account, name='verify-account'),
    path('login/', login_user, name='login'),
    path('admin/doctors/', register_doctor, name='register-doctor'),
]