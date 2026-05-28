// frontend\src\components\auth\AuthForm.js
import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';
import Input from '../ui/Input';
import Button from '../ui/Button';

const LOGIN_MUTATION = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      message
      success
    }
  }
`;

const REGISTER_MUTATION = gql`
  mutation Register($username: String!, $password: String!, $email: String!) {
    register(username: $username, password: $password, email: $email)
  }
`;

const REQUEST_RESET_MUTATION = gql`
  mutation RequestReset($email: String!) {
    requestPasswordReset(email: $email)
  }
`;

const CONFIRM_RESET_MUTATION = gql`
  mutation ConfirmReset($uid: String!, $token: String!, $newPassword: String!) {
    confirmPasswordReset(uid: $uid, token: $token, newPassword: $newPassword)
  }
`;

const AuthForm = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState('login');
  
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [uid, setUid] = useState(''); 
  const [token, setToken] = useState(''); 
  
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('');

  const [loginMutation, { loading: loginLoading }] = useMutation(LOGIN_MUTATION);
  const [registerMutation, { loading: registerLoading }] = useMutation(REGISTER_MUTATION);
  const [requestReset, { loading: requestLoading }] = useMutation(REQUEST_RESET_MUTATION);
  const [confirmReset, { loading: confirmLoading }] = useMutation(CONFIRM_RESET_MUTATION);

  const isSubmitting = loginLoading || registerLoading || requestLoading || confirmLoading;

  const resetFormFields = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setUid('');
    setToken('');
    setFeedback('');
  };

  const handleModeChange = (newMode) => {
    resetFormFields();
    setMode(newMode);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback('');

    try {
      if (mode === 'login') {
        const { data } = await loginMutation({ variables: { username, password } });
        const result = data?.login;
        if (result?.success) {
          localStorage.setItem('token', result.token);
          if (onLoginSuccess) onLoginSuccess(result);
        } else {
          setFeedback(result?.message || 'خطا در ورود');
          setFeedbackType('error');
        }
      } 
      
      else if (mode === 'register') {
        const { data } = await registerMutation({ variables: { username, password, email } });
        setFeedback(data?.register || 'ثبت‌نام انجام شد');
        setFeedbackType('success');
        setMode('login'); 
      }

      else if (mode === 'forgot') {
        if (!email) {
          setFeedback('لطفاً ایمیل خود را وارد کنید');
          setFeedbackType('error');
          return;
        }
        await requestReset({ variables: { email } });
        setFeedback('اگر ایمیل معتبر باشد، اطلاعات بازیابی ارسال شد. لطفاً UID و Token را چک کنید.');
        setFeedbackType('success');
        setMode('reset_confirm'); 
      }

      else if (mode === 'reset_confirm') {
        if (!uid || !token || !password) {
          setFeedback('تکمیل تمام فیلدها الزامی است');
          setFeedbackType('error');
          return;
        }
        const { data } = await confirmReset({ variables: { uid, token, newPassword: password } });
        if (data?.confirmPasswordReset) {
          setFeedback('رمز عبور با موفقیت تغییر کرد. اکنون وارد شوید.');
          setFeedbackType('success');
          setMode('login');
        }
      }

    } catch (error) {
      setFeedback(error.message);
      setFeedbackType('error');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-xl rounded-xl border border-gray-200 text-right" dir="rtl">
      
      <h1 className="text-2xl font-bold text-center mb-3">
        {mode === "login" && "ورود به حساب"}
        {mode === "register" && "ساخت حساب جدید"}
        {mode === "forgot" && "بازیابی رمز عبور"}
        {mode === "reset_confirm" && "تنظیم رمز جدید"}
      </h1>

      {feedback && (
        <div className={`p-3 rounded text-center mb-4 text-sm ${
          feedbackType === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
        }`}>
          {feedback}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {(mode === 'login' || mode === 'register') && (
          <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="نام کاربری" />
        )}

        {(mode === 'register' || mode === 'forgot') && (
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ایمیل" />
        )}

        {mode === 'reset_confirm' && (
          <>
            <Input value={uid} onChange={(e) => setUid(e.target.value)} placeholder="UID (از ایمیل کپی کنید)" />
            <Input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token (از ایمیل کپی کنید)" />
          </>
        )}

        {mode !== 'forgot' && (
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'reset_confirm' ? "رمز عبور جدید" : "رمز عبور"}
            type="password"
          />
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "در حال پردازش..." : 
            mode === "login" ? "ورود" : 
            mode === "register" ? "ثبت‌نام" : 
            mode === "forgot" ? "ارسال ایمیل بازیابی" : "تغییر رمز عبور"}
        </Button>
      </form>

      <div className="mt-6 text-center space-y-2 text-sm">
        {mode === 'login' && (
          <>
            <button onClick={() => handleModeChange('register')} className="block w-full text-blue-600 hover:underline">حساب ندارید؟ ثبت‌نام کنید</button>
            <button onClick={() => handleModeChange('forgot')} className="block w-full text-gray-500 hover:underline">رمز عبور را فراموش کرده‌اید؟</button>
          </>
        )}
        
        {mode !== 'login' && (
          <button onClick={() => handleModeChange('login')} className="block w-full text-blue-600 hover:underline">بازگشت به صفحه ورود</button>
        )}

        {mode === 'forgot' && (
          <button onClick={() => handleModeChange('reset_confirm')} className="block w-full text-gray-400 hover:underline text-xs">کد بازیابی دارید؟ وارد کنید</button>
        )}
      </div>

    </div>
  );
};

export default AuthForm;
