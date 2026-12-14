

from django.contrib.auth.models import User
from django.db import transaction
from django.utils import timezone
from datetime import timedelta
import secrets

from rest_framework import serializers
from django.contrib.auth.hashers import make_password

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

class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = '__all__'

class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['patient']

class AppointmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = '__all__'

class PrescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prescription
        fields = '__all__'

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['payment_date']

    def validate(self, attrs):
        payment_method = attrs.get(
            'payment_method',
            getattr(self.instance, 'payment_method', None)
        )

        transaction_reference = attrs.get(
            'transaction_reference',
            getattr(self.instance, 'transaction_reference', None)
        )

        if payment_method == 'bank_transfer' and not transaction_reference:
            raise serializers.ValidationError({
                'transaction_reference': 'A bank transaction reference is required.'
            })

        return attrs

class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = '__all__'

class PatientRegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    password = serializers.CharField(write_only=True, min_length=8)
    date_of_birth = serializers.DateField()
    gender = serializers.CharField()
    address = serializers.CharField()

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        if Patient.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        if Doctor.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=password,
            first_name=validated_data['full_name'],
            is_active=False
        )

        Patient.objects.create(
            user=user,
            full_name=validated_data['full_name'],
            email=validated_data['email'],
            phone=validated_data['phone'],
            date_of_birth=validated_data['date_of_birth'],
            gender=validated_data['gender'],
            address=validated_data['address']
        )

        verification_code = str(secrets.randbelow(900000) + 100000)

        EmailVerification.objects.create(
            user=user,
            code_hash=make_password(verification_code),
            expires_at=timezone.now() + timedelta(minutes=10)
        )

        user.verification_code = verification_code

        return user

class DoctorCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    password = serializers.CharField(write_only=True, min_length=8)
    specialization = serializers.CharField()
    qualification = serializers.CharField()
    experience_years = serializers.IntegerField(min_value=0)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        if Patient.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        if Doctor.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=password,
            first_name=validated_data['full_name']
        )

        Doctor.objects.create(
            user=user,
            full_name=validated_data['full_name'],
            email=validated_data['email'],
            phone=validated_data['phone'],
            specialization=validated_data['specialization'],
            qualification=validated_data['qualification'],
            experience_years=validated_data['experience_years'],
            available=False
        )

        return user