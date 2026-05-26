from django.core.mail.backends.smtp import EmailBackend as SMTPBackend
from django.core.mail.backends.filebased import EmailBackend as FileBackend

class MultiEmailBackend:
    def __init__(self, *args, **kwargs):
        self.smtp = SMTPBackend(*args, **kwargs)
        self.file = FileBackend(*args, **kwargs)

    def send_messages(self, messages):
        self.file.send_messages(messages)        # log to file
        return self.smtp.send_messages(messages) # send for real

    def open(self):
        self.smtp.open()

    def close(self):
        self.smtp.close()