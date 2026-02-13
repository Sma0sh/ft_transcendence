from django.shortcuts import render
from django.http import HttpResponse
from webapp.models import Users

# Create your views here.
def all_user(request):
	every_user = ""
	for item in Users.objects.all():
		every_user += item.name + ", " + item.email + "<br>"
		
	return HttpResponse(every_user)