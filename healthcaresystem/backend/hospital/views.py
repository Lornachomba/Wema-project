
from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.hashers import check_password
from django.utils import timezone
from django.db.models import Q

from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from .models import (
    Doctor,
    Patient,
    Booking,
    Appointment,
    Prescription,
    Payment,
    Feedback,
    EmailVerification
)

from .serializers import (
    DoctorSerializer,
    PatientSerializer,
    BookingSerializer,
    AppointmentSerializer,
    PrescriptionSerializer,
    PaymentSerializer,
    FeedbackSerializer,
    PatientRegisterSerializer,
    DoctorCreateSerializer
)

from .permissions import (
    IsAdmin,
    IsPatientOrAdmin,
    IsDoctorOrAdmin
)


def is_admin(user):
    return user.is_authenticated and (
        user.is_staff or user.is_superuser
    )


def is_patient(user):
    return user.is_authenticated and hasattr(user, 'patient_profile')


def is_doctor(user):
    return user.is_authenticated and hasattr(user, 'doctor_profile')


# DOCTORS

class DoctorViewSet(viewsets.ModelViewSet):
    queryset = Doctor.objects.all()
    serializer_class = DoctorSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]

        if self.action == 'my_profile':
            return [IsAuthenticated()]

        return [IsAdmin()]

    @action(
        detail=False,
        methods=['get', 'patch'],
        permission_classes=[IsAuthenticated],
        url_path='me'
    )
    def my_profile(self, request):
        if not is_doctor(request.user):
            raise PermissionDenied(
                "Only doctors can access this endpoint."
            )

        doctor = request.user.doctor_profile

        if request.method == 'PATCH':
            if 'available' not in request.data:
                return Response({
                    'error': 'Availability status is required.'
                }, status=status.HTTP_400_BAD_REQUEST)

            available = request.data.get('available')

            if not isinstance(available, bool):
                return Response({
                    'error': 'Availability must be true or false.'
                }, status=status.HTTP_400_BAD_REQUEST)

            doctor.available = available
            doctor.save(update_fields=['available'])

        serializer = self.get_serializer(doctor)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# PATIENTS

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]

        return [IsAdmin()]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return Patient.objects.all()

        if is_patient(user):
            return Patient.objects.filter(user=user)

        if is_doctor(user):
            return Patient.objects.filter(
                Q(bookings__doctor__user=user) |
                Q(appointments__doctor__user=user)
            ).distinct()

        return Patient.objects.none()


# BOOKINGS

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]

        if self.action == 'create':
            return [IsPatientOrAdmin()]

        return [IsAdmin()]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return Booking.objects.all()

        if is_patient(user):
            return Booking.objects.filter(patient__user=user)

        if is_doctor(user):
            return Booking.objects.filter(doctor__user=user)

        return Booking.objects.none()

    def perform_create(self, serializer):
        user = self.request.user

        if is_admin(user):
            serializer.save()
            return

        if is_patient(user):
            serializer.save(patient=user.patient_profile)
            return

        raise PermissionDenied(
            "Only patients and administrators can create bookings."
        )


# APPOINTMENTS

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]

        if self.action == 'create':
            return [IsAdmin()]

        return [IsDoctorOrAdmin()]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return Appointment.objects.all()

        if is_patient(user):
            return Appointment.objects.filter(patient__user=user)

        if is_doctor(user):
            return Appointment.objects.filter(doctor__user=user)

        return Appointment.objects.none()


# PRESCRIPTIONS

class PrescriptionViewSet(viewsets.ModelViewSet):
    queryset = Prescription.objects.all()
    serializer_class = PrescriptionSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]

        return [IsDoctorOrAdmin()]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return Prescription.objects.all()

        if is_patient(user):
            return Prescription.objects.filter(
                appointment__patient__user=user
            )

        if is_doctor(user):
            return Prescription.objects.filter(
                appointment__doctor__user=user
            )

        return Prescription.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        appointment = serializer.validated_data['appointment']

        if is_admin(user):
            serializer.save()
            return

        if is_doctor(user):
            if appointment.doctor.user_id != user.id:
                raise PermissionDenied(
                    "You can only prescribe medication for your own appointments."
                )

            serializer.save()
            return

        raise PermissionDenied(
            "Only doctors and administrators can create prescriptions."
        )


# PAYMENTS

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]

        return [IsAdmin()]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return Payment.objects.all().order_by('-payment_date')

        if is_patient(user):
            return Payment.objects.filter(
                appointment__patient__user=user
            ).order_by('-payment_date')

        return Payment.objects.none()


# FEEDBACK

class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]

        if self.action == 'create':
            return [IsPatientOrAdmin()]

        return [IsAdmin()]

    def get_queryset(self):
        user = self.request.user

        if is_admin(user):
            return Feedback.objects.all()

        if is_patient(user):
            return Feedback.objects.filter(patient__user=user)

        if is_doctor(user):
            return Feedback.objects.filter(doctor__user=user)

        return Feedback.objects.none()

    def perform_create(self, serializer):
        user = self.request.user

        if is_admin(user):
            serializer.save()
            return

        if is_patient(user):
            serializer.save(patient=user.patient_profile)
            return

        raise PermissionDenied(
            "Only patients and administrators can submit feedback."
        )


# PATIENT REGISTRATION

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    serializer = PatientRegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        if settings.DEBUG:
            print("\n========================================")
            print("WEMA HEALTHCARE - EMAIL VERIFICATION")
            print(f"Email: {user.email}")
            print(f"Verification Code: {user.verification_code}")
            print("Expires in: 10 minutes")
            print("========================================\n")

        return Response({
            'message': 'Registration successful. Verify your account before logging in.',
            'user_id': user.id,
            'email': user.email,
            'role': 'patient',
            'expires_in_minutes': 10
        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# VERIFY PATIENT ACCOUNT

@api_view(['POST'])
@permission_classes([AllowAny])
def verify_account(request):
    email = request.data.get('email')
    code = request.data.get('code')

    if not email or not code:
        return Response({
            'error': 'Email and verification code are required.'
        }, status=status.HTTP_400_BAD_REQUEST)

    if not str(code).isdigit() or len(str(code)) != 6:
        return Response({
            'error': 'Verification code must contain exactly six digits.'
        }, status=status.HTTP_400_BAD_REQUEST)

    User = get_user_model()

    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return Response({
            'error': 'Invalid email or verification code.'
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        verification = user.email_verification
    except EmailVerification.DoesNotExist:
        return Response({
            'error': 'No verification request found for this account.'
        }, status=status.HTTP_400_BAD_REQUEST)

    if verification.verified_at is not None:
        return Response({
            'message': 'This account has already been verified.'
        }, status=status.HTTP_200_OK)

    if user.is_active:
        return Response({
            'message': 'This account is already active.'
        }, status=status.HTTP_200_OK)

    if verification.attempts >= 5:
        return Response({
            'error': 'Maximum verification attempts exceeded. Please contact support.'
        }, status=status.HTTP_400_BAD_REQUEST)

    if timezone.now() > verification.expires_at:
        return Response({
            'error': 'Verification code has expired. A new code is required.'
        }, status=status.HTTP_400_BAD_REQUEST)

    if not check_password(str(code), verification.code_hash):
        verification.attempts += 1
        verification.save(update_fields=['attempts'])

        remaining = 5 - verification.attempts

        return Response({
            'error': 'Incorrect verification code.',
            'attempts_remaining': remaining
        }, status=status.HTTP_400_BAD_REQUEST)

    user.is_active = True
    user.save(update_fields=['is_active'])

    verification.verified_at = timezone.now()
    verification.code_hash = ''
    verification.save(update_fields=['verified_at', 'code_hash'])

    return Response({
        'message': 'Account verified successfully. You can now log in.',
        'email': user.email,
        'verified': True
    }, status=status.HTTP_200_OK)


# ADMIN DOCTOR REGISTRATION

@api_view(['POST'])
@permission_classes([IsAdmin])
def register_doctor(request):
    serializer = DoctorCreateSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        return Response({
            'message': 'Doctor registered successfully.',
            'user_id': user.id,
            'email': user.email,
            'role': 'doctor'
        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# USER LOGIN

@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({
            'error': 'Email and password are required.'
        }, status=status.HTTP_400_BAD_REQUEST)

    User = get_user_model()

    try:
        user_obj = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return Response({
            'error': 'Invalid email or password.'
        }, status=status.HTTP_401_UNAUTHORIZED)

    if not check_password(password, user_obj.password):
        return Response({
            'error': 'Invalid email or password.'
        }, status=status.HTTP_401_UNAUTHORIZED)

    if not user_obj.is_active:
        if hasattr(user_obj, 'patient_profile'):
            return Response({
                'error': 'Please verify your account before logging in.'
            }, status=status.HTTP_403_FORBIDDEN)

        return Response({
            'error': 'This account is inactive.'
        }, status=status.HTTP_403_FORBIDDEN)

    user = authenticate(
        request,
        username=user_obj.get_username(),
        password=password
    )

    if user is None:
        return Response({
            'error': 'Invalid email or password.'
        }, status=status.HTTP_401_UNAUTHORIZED)

    token, created = Token.objects.get_or_create(user=user)

    role = 'admin' if is_admin(user) else (
        'doctor' if is_doctor(user) else (
            'patient' if is_patient(user) else 'user'
        )
    )

    return Response({
        'message': 'Login successful.',
        'token': token.key,
        'user_id': user.id,
        'email': user.email,
        'role': role
    }, status=status.HTTP_200_OK)
