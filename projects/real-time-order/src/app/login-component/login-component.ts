import { Component } from '@angular/core';
import { Login } from '../interfaces/login';
import { AuthService } from '../services/auth-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Register } from '../interfaces/register';
import { User } from '../interfaces/user';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-login-component',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.css']
})
export class LoginComponent {

  login: Login = { email: '', password: '' };
  register: Register = { username: '', email: '', password: '' };
  user: User = {
    id: 0,
    username: '',
    email: '',
    password: '',
    createAt: new Date(),
    role: '',
    orders:[],
    addresses:[]
  };

  otpValues: string[] = ['', '', '', ''];
  isotp = false;
  isSignUp = false;
  isforgot = false;
  ispass = false;
  isSubmitting = false;

  errorMessage: string = '';
  successMessage: string = '';

// registerErrors: any;

  header = new HttpHeaders().set('content-type', 'application/json');
  public url = 'http://localhost:1111';

  constructor(
    private serv: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  // Toggle signup/login
  isSignup() {
    this.isSignUp = !this.isSignUp;
    this.clearMessages();
  }



  clearMessages() {
  this.errorMessage = '';
  this.successMessage = '';
  this.registerErrors = {};
  this.loginErrors = {};
}

  clearRegisterAndLogin() {
    this.register = { username: '', email: '', password: '' };

  }

  clearOtpInputs() {
    const inputs = document.querySelectorAll('.otp input') as NodeListOf<HTMLInputElement>;
    inputs.forEach(input => input.value = '');
    this.otpValues = ['', '', '', ''];
  }

  collectOtpValues(): string[] {
    const inputs = document.querySelectorAll('.otp input') as NodeListOf<HTMLInputElement>;
    return Array.from(inputs).map(input => input.value);
  }

 // ------------------- LOGIN -------------------
loginErrors: Record<string, string> = {};   // field-wise login errors
registerErrors: Record<string, string> = {}; // field-wise register errors

loginme(login: Login) {
  if (!login.email || !login.password || this.isSubmitting) return;

  this.isSubmitting = true;
  this.clearMessages();
//  alert('Checking credentials');
  this.serv.login(login).subscribe({
    next: (data) => {
      // ✅ Save user + token
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.user.role.toLowerCase());
      this.user = data.user;

      // ✅ Analytics call (optional)
      this.http.post(this.url + '/api/analytics/signin', {}, { headers: this.header }).subscribe();

      this.successMessage = 'Login successful!';
      this.isSubmitting = false;

      // ✅ Role based navigation
      this.router.navigate([this.user.role === 'ADMIN' ? '/admin' : '/home']);
    },
    error: (err) => {
      this.isSubmitting = false;
      console.log(err)
      this.handleError(err, 'login');
    }
  });
}

// ------------------- REGISTER -------------------
registerUser() {
  if (!this.register.username || !this.register.email || !this.register.password || this.isSubmitting) return;
  this.isSubmitting = true;
  this.clearMessages();
      alert('Check credentials');
  this.serv.register(this.register).subscribe({
    next: (res: string) => {
      this.successMessage = res;

      // ✅ Pre-fill login details for OTP
      this.login.email = this.register.email;
      this.login.password = this.register.password;

      this.isotp = true;
      this.isSubmitting = false;
    },
    error: (err) => {
      this.isSubmitting = false;
      this.handleError(err, 'register'); // ✅ use common handler
    }
  });
}

// ------------------- COMMON ERROR HANDLER -------------------
private handleError(err: any, type: 'login' | 'register') {
  console.log('Raw error:', err);

  // reset specific error object
  if (type === 'login') this.loginErrors = {};
  else this.registerErrors = {};

  const setFieldErrors = (errors: Record<string, string>) => {
    if (type === 'login') this.loginErrors = errors;
    else this.registerErrors = errors;
    this.errorMessage=errors['message']
    console.log('Field errors:', this.errorMessage);
  };

  // ✅ Handle different error shapes
  if (err.error) {
    if (typeof err.error === 'string') {
      try {
        setFieldErrors(JSON.parse(err.error));

      } catch {
        this.errorMessage = 'Something went wrong!';
      }
    } else if (typeof err.error === 'object' && !Array.isArray(err.error)) {
      // Single message or field-wise
      if (err.error.message) this.errorMessage = err.error.message;
      else setFieldErrors(err.error);
    } else {
      this.errorMessage = 'Unexpected server response!';
    }
  } else {
    this.errorMessage = 'Network error!';
  }
}





  onInput(event: Event, nextInput: HTMLInputElement) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
    this.otpValues = this.collectOtpValues();
    if (input.value.length >= 1 && nextInput) nextInput.focus();
  }

  onFinalInput(event: Event) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
    this.otpValues = this.collectOtpValues();

    if (this.otpValues.join('').length === 4) {
      setTimeout(() => {
        this.submitOtp();
        this.clearOtpInputs();
      }, 500);
    }
  }

  submitOtp() {
    const otp = this.otpValues.join('');
    if (!otp) {
      this.errorMessage = 'Please enter OTP!';
      return;
    }
    this.clearMessages();
    this.isotp = false;

    if (this.isSignUp) {
      this.serv.verifyOtp(this.register.email, otp).subscribe({
        next: (res: string) => {
          this.successMessage = res;
          alert(this.successMessage)
          this.clearRegisterAndLogin();
          this.isSignUp = false;
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'OTP verification failed!';
          console.log(err)
          this.isotp = true;
        }
      });
    } else if (this.isforgot) {
      this.successMessage = 'OTP verified! You can now change password.';
      this.ispass = true;
    }
  }

  // ------------------- FORGOT PASSWORD -------------------
  isForgot() {
    this.clearLogin();
    this.isforgot = true;
    this.clearMessages();
  }
  clearLogin() {
    this.login = { email: '', password: '' };
  }

  changePassword() {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    this.clearMessages();

    this.serv.changePassword(this.login).subscribe({
      next: (res: any) => {
        this.successMessage = res.message;
        this.isforgot = false;
        this.ispass = false;
        this.isSubmitting = false;
        this.clearLogin();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Password change failed!';
        this.isSubmitting = false;
        console.log(err)
      }
    });
  }
}
