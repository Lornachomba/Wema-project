from django.contrib import admin
from .models import (
    Doctor,
    Patient,
    Booking,
    Appointment,
    Prescription,
    Payment,
    Feedback
)

admin.site.register(Doctor)
admin.site.register(Patient)
admin.site.register(Booking)
admin.site.register(Appointment)
admin.site.register(Prescription)
admin.site.register(Payment)
admin.site.register(Feedback)