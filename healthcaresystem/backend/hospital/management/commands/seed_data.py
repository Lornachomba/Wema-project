
from datetime import time, timedelta
from decimal import Decimal

from django.contrib.auth.models import User
from django.db import transaction
from django.utils import timezone
from django.core.management.base import BaseCommand

from hospital.models import (
    Doctor,
    Patient,
    Booking,
    Appointment,
    Prescription,
    Payment,
    Feedback,
)


class Command(BaseCommand):
    help = "Seed the hospital database with sample data"

    def create_user(self, username, email, password, is_admin=False):
        user, created = User.objects.get_or_create(
            username=username,
            defaults={"email": email},
        )

        user.email = email
        user.is_staff = is_admin
        user.is_superuser = is_admin
        user.set_password(password)
        user.save()

        return user

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write("Starting database seeding...")

        today = timezone.localdate()

        # 1. Create admin account
        self.create_user(
            username="seedadmin",
            email="admin@hospital.com",
            password="Admin123!",
            is_admin=True,
        )

        # 2. Create doctors and doctor accounts
        doctors_data = [
            {
                "name": "Dr. James Mwangi",
                "email": "doctor1@hospital.com",
                "phone": "0711000001",
                "specialization": "Cardiology",
                "qualification": "MBBS, MD Cardiology",
                "experience": 10,
            },
            {
                "name": "Dr. Mary Wanjiku",
                "email": "doctor2@hospital.com",
                "phone": "0711000002",
                "specialization": "Pediatrics",
                "qualification": "MBBS, MMed Pediatrics",
                "experience": 7,
            },
            {
                "name": "Dr. Peter Kamau",
                "email": "doctor3@hospital.com",
                "phone": "0711000003",
                "specialization": "Neurology",
                "qualification": "MBBS, MMed Neurology",
                "experience": 8,
            },
            {
                "name": "Dr. Grace Achieng",
                "email": "doctor4@hospital.com",
                "phone": "0711000004",
                "specialization": "Dermatology",
                "qualification": "MBBS, MD Dermatology",
                "experience": 6,
            },
            {
                "name": "Dr. David Otieno",
                "email": "doctor5@hospital.com",
                "phone": "0711000005",
                "specialization": "General Surgery",
                "qualification": "MBBS, MMed Surgery",
                "experience": 12,
            },
        ]

        doctors = []

        for index, data in enumerate(doctors_data, start=1):
            user = self.create_user(
                username=f"doc{index}",
                email=data["email"],
                password="Doctor123!",
            )

            doctor, created = Doctor.objects.update_or_create(
                email=data["email"],
                defaults={
                    "user": user,
                    "full_name": data["name"],
                    "phone": data["phone"],
                    "specialization": data["specialization"],
                    "qualification": data["qualification"],
                    "experience_years": data["experience"],
                    "available": True,
                },
            )

            doctors.append(doctor)

        # 3. Create patients and patient accounts
        patients_data = [
            ("John Kamau", "patient1@gmail.com", "0722000001", "Male", "Nairobi"),
            ("Mary Njeri", "patient2@gmail.com", "0722000002", "Female", "Kiambu"),
            ("Brian Otieno", "patient3@gmail.com", "0722000003", "Male", "Kisumu"),
            ("Faith Wambui", "patient4@gmail.com", "0722000004", "Female", "Nakuru"),
            ("Kevin Kiptoo", "patient5@gmail.com", "0722000005", "Male", "Eldoret"),
            ("Lydia Akinyi", "patient6@gmail.com", "0722000006", "Female", "Mombasa"),
            ("Samuel Maina", "patient7@gmail.com", "0722000007", "Male", "Nyeri"),
            ("Esther Atieno", "patient8@gmail.com", "0722000008", "Female", "Kisumu"),
            ("Daniel Mutua", "patient9@gmail.com", "0722000009", "Male", "Machakos"),
            ("Nancy Chebet", "patient10@gmail.com", "0722000010", "Female", "Kericho"),
        ]

        patients = []

        for index, data in enumerate(patients_data, start=1):
            full_name, email, phone, gender, town = data

            user = self.create_user(
                username=f"patient{index}",
                email=email,
                password="Patient123!",
            )

            patient, created = Patient.objects.update_or_create(
                email=email,
                defaults={
                    "user": user,
                    "full_name": full_name,
                    "phone": phone,
                    "date_of_birth": today - timedelta(days=365 * (25 + index)),
                    "gender": gender,
                    "address": f"{town}, Kenya",
                },
            )

            patients.append(patient)

        # 4. Create bookings and appointments
        reasons = [
            "Routine medical checkup",
            "Persistent headache",
            "General body weakness",
            "Skin irritation",
            "Chest discomfort",
            "Child health consultation",
            "Follow-up consultation",
            "General medical examination",
        ]

        bookings = []
        appointments = []

        for index in range(8):
            patient = patients[index]
            doctor = doctors[index % len(doctors)]
            appointment_date = today - timedelta(days=30 - index)

            booking, created = Booking.objects.update_or_create(
                patient=patient,
                doctor=doctor,
                requested_date=appointment_date,
                requested_time=time(9 + (index % 6), 0),
                defaults={
                    "reason": reasons[index],
                    "status": "approved",
                },
            )

            bookings.append(booking)

            appointment, created = Appointment.objects.update_or_create(
                booking=booking,
                defaults={
                    "patient": patient,
                    "doctor": doctor,
                    "appointment_date": appointment_date,
                    "appointment_time": booking.requested_time,
                    "diagnosis": "Initial consultation completed.",
                    "notes": "Patient examined and advised accordingly.",
                    "status": "completed",
                },
            )

            appointments.append(appointment)

        # 5. Create prescriptions
        prescriptions_data = [
            ("Paracetamol", "500mg", "Twice daily", "5 days"),
            ("Amoxicillin", "500mg", "Three times daily", "7 days"),
            ("Ibuprofen", "400mg", "Twice daily", "5 days"),
            ("Cetirizine", "10mg", "Once daily", "5 days"),
            ("Omeprazole", "20mg", "Once daily", "14 days"),
        ]

        for index, data in enumerate(prescriptions_data):
            medication, dosage, frequency, duration = data

            Prescription.objects.get_or_create(
                appointment=appointments[index],
                medication_name=medication,
                defaults={
                    "dosage": dosage,
                    "frequency": frequency,
                    "duration": duration,
                    "instructions": "Take as directed by the doctor.",
                },
            )

        # 6. Create payments
        for index, appointment in enumerate(appointments):
            Payment.objects.get_or_create(
                appointment=appointment,
                transaction_reference=f"SEED-TXN-{index + 1:03d}",
                defaults={
                    "amount": Decimal("1500.00"),
                    "payment_method": "M-Pesa",
                    "status": "paid" if index < 6 else "pending",
                },
            )

        # 7. Create feedback
        feedback_data = [
            (5, "Excellent service and professional care."),
            (4, "The doctor was helpful and friendly."),
            (5, "Very good consultation experience."),
            (4, "The staff were supportive."),
            (5, "I received excellent medical attention."),
        ]

        for index, data in enumerate(feedback_data):
            rating, comment = data
            appointment = appointments[index]

            Feedback.objects.get_or_create(
                patient=appointment.patient,
                appointment=appointment,
                defaults={
                    "doctor": appointment.doctor,
                    "rating": rating,
                    "comment": comment,
                },
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Database seeding completed successfully!"
            )
        )

        self.stdout.write("Admin: seedadmin / Admin123!")
        self.stdout.write("Doctors: doc1 to doc5 / Doctor123!")
        self.stdout.write("Patients: patient1 to patient10 / Patient123!")
