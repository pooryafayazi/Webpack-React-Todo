// frontend\src\App.js
import React, { useEffect, useMemo, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import TodoList from './components/todo/TodoList';
import AuthForm from './components/auth/AuthForm';
import Input from './components/ui/Input';
import Button from './components/ui/Button';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

const ME_QUERY = gql`
  query Me {
    me {
      id
      username
      email
    }
  }
`;

const GET_TODOS = gql`
  query GetTodos {
    todos {
      id
      title
      isDone
    }
  }
`;

const DELETE_TODO = gql`
  mutation DeleteTodo($id: ID!) {
    deleteTodo(id: $id)
  }
`;

const CREATE_TODO = gql`
  mutation CreateTodo($title: String!) {
    createTodo(title: $title) {
      id
      title
      isDone
    }
  }
`;

const TOGGLE_TODO = gql`
  mutation ToggleTodo($id: ID!) {
    toggleTodo(id: $id) {
      id
      isDone
    }
  }
`;

const CHANGE_PASSWORD_MUTATION = gql`
  mutation ChangePassword($oldPassword: String!, $newPassword: String!, $newPasswordConfirm: String!) {
    changePassword(oldPassword: $oldPassword, newPassword: $newPassword, newPasswordConfirm: $newPasswordConfirm) {
      token
      message
      success
    }
  }
`;

function LoginPage({ hasToken, setHasToken, refetchMe }) {
  if (hasToken) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2 text-center">Todo Pro</h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          برای ادامه وارد شوید
        </p>

        <AuthForm
          onLoginSuccess={() => {
            setHasToken(true);
            refetchMe();
          }}
        />
      </div>
    </div>
  );
}


function HomePage({
  meData,
  meError,
  meLoading,
  todosData,
  todosError,
  isBusy,
  inputValue,
  setInputValue,
  handleAddTodo,
  handleDelete,
  handleToggle,
  handleLogout,
  showChangePassword,
  setShowChangePassword,
  oldPassword,
  setOldPassword,
  newPassword,
  setNewPassword,
  newPasswordConfirm,
  setNewPasswordConfirm,
  changePasswordFeedback,
  handleChangePasswordSubmit,
}) {
  if (meLoading) {
    return (
      <p className="text-center mt-10 text-gray-500">
        در حال بررسی وضعیت ورود...
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto mt-6 p-6 bg-white shadow-lg rounded-lg">
        <div className="flex items-start justify-between mb-6">
          <div className="text-right">
            <h1 className="text-2xl font-extrabold">
              Todo <span className="text-blue-600">Pro</span>
            </h1>

            <div className="mt-2 text-sm text-gray-600 space-y-1">
              <div>
                <span className="font-semibold">کاربر:</span> {meData?.me?.username || '—'}
              </div>
              <div>
                <span className="font-semibold">ایمیل:</span> {meData?.me?.email || '—'}
              </div>
            </div>
          </div>

          <Button onClick={handleLogout} className="bg-red-500 hover:bg-red-600">
            خروج
          </Button>
        </div>

        <div className="mt-6 border-t pt-4 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-700">امنیت حساب</h2>

            <Button
              onClick={() => {
                setShowChangePassword((prev) => !prev);
              }}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800"
            >
              {showChangePassword ? 'بستن' : 'تغییر رمز'}
            </Button>
          </div>

          {showChangePassword && (
            <form onSubmit={handleChangePasswordSubmit} className="mt-4 space-y-3">
              <Input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="رمز عبور فعلی"
              />

              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="رمز عبور جدید"
              />

              <Input
                type="password"
                value={newPasswordConfirm}
                onChange={(e) => setNewPasswordConfirm(e.target.value)}
                placeholder="تکرار رمز عبور جدید"
              />

              {changePasswordFeedback && (
                <p
                  className={`text-sm ${
                    changePasswordFeedback.type === 'success'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {changePasswordFeedback.text}
                </p>
              )}

              <Button type="submit" disabled={isBusy} className="w-full">
                ذخیره رمز جدید
              </Button>
            </form>
          )}
        </div>

        <div className="flex gap-2 border-t pt-4 mb-4">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="چه کاری باید انجام شود؟"
          />
          <Button onClick={handleAddTodo} disabled={isBusy}>
            افزودن
          </Button>
        </div>

        {meError && (
          <p className="text-center mt-4 text-red-500 text-sm">
            خطای کاربر: {meError.message}
          </p>
        )}

        {todosError && (
          <p className="text-center mt-4 text-red-500 text-sm">
            خطای تسک‌ها: {todosError.message}
          </p>
        )}

        <TodoList
          todos={todosData?.todos || []}
          onDelete={handleDelete}
          onToggle={handleToggle}
        />
      </div>
    </div>
  );
}


function ProtectedRoute({ hasToken, children }) {
  if (!hasToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


function App() {
  const navigate = useNavigate();

  const [hasToken, setHasToken] = useState(() => Boolean(localStorage.getItem('token')));
  const [inputValue, setInputValue] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [changePasswordFeedback, setChangePasswordFeedback] = useState(null);

  const {
    data: meData,
    loading: meLoading,
    error: meError,
    refetch: refetchMe,
  } = useQuery(ME_QUERY, {
    skip: !hasToken,
    fetchPolicy: 'network-only',
  });

  const isAuthenticated = useMemo(() => {
    return Boolean(meData?.me);
  }, [meData]);

  const {
    data: todosData,
    loading: todosLoading,
    error: todosError,
    refetch: refetchTodos,
  } = useQuery(GET_TODOS, {
    skip: !isAuthenticated,
    fetchPolicy: 'cache-and-network',
  });

  const [createTodoMutation, { loading: creating }] = useMutation(CREATE_TODO);
  const [deleteTodoMutation, { loading: deleting }] = useMutation(DELETE_TODO);
  const [toggleTodoMutation, { loading: toggling }] = useMutation(TOGGLE_TODO);
  const [changePasswordMutation, { loading: changingPassword }] = useMutation(CHANGE_PASSWORD_MUTATION);

  const isBusy = meLoading || todosLoading || creating || deleting || toggling || changingPassword;

  useEffect(() => {
    if (!hasToken) return;
    if (!meError) return;

    localStorage.removeItem('token');
    setHasToken(false);
    navigate('/login', { replace: true });
  }, [hasToken, meError, navigate]);

  useEffect(() => {
    if (!hasToken) {
      navigate('/login', { replace: true });
    }
  }, [hasToken, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setHasToken(false);

    setOldPassword('');
    setNewPassword('');
    setNewPasswordConfirm('');
    setChangePasswordFeedback(null);
    setShowChangePassword(false);

    navigate('/login', { replace: true });
  };

  const handleAddTodo = async () => {
    const title = inputValue.trim();

    if (!title) return;

    await createTodoMutation({
      variables: { title },
    });

    setInputValue('');
    await refetchTodos();
  };

  const handleDelete = async (id) => {
    await deleteTodoMutation({
      variables: { id },
    });

    await refetchTodos();
  };

  const handleToggle = async (id) => {
    await toggleTodoMutation({
      variables: { id },
    });

    await refetchTodos();
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();

    setChangePasswordFeedback(null);

    if (!oldPassword || !newPassword || !newPasswordConfirm) {
      setChangePasswordFeedback({
        type: 'error',
        text: 'لطفاً همه فیلدهای تغییر رمز را پر کنید.',
      });
      return;
    }

    if (newPassword !== newPasswordConfirm) {
      setChangePasswordFeedback({
        type: 'error',
        text: 'رمز عبور جدید و تکرار آن مطابقت ندارند.',
      });
      return;
    }

    try {
      const result = await changePasswordMutation({
        variables: {
          oldPassword,
          newPassword,
          newPasswordConfirm,
        },
      });

      const payload = result?.data?.changePassword;

      if (!payload) {
        setChangePasswordFeedback({
          type: 'error',
          text: 'پاسخ غیرمنتظره از سرور دریافت شد.',
        });
        return;
      }

      if (!payload.success) {
        setChangePasswordFeedback({
          type: 'error',
          text: payload.message || 'تغییر رمز ناموفق بود.',
        });
        return;
      }

      if (payload.token) {
        localStorage.setItem('token', payload.token);
      }

      setChangePasswordFeedback({
        type: 'success',
        text: payload.message || 'رمز عبور با موفقیت تغییر یافت.',
      });

      setOldPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');

      await refetchMe();
      await refetchTodos();

      setShowChangePassword(false);
    } catch (err) {
      setChangePasswordFeedback({
        type: 'error',
        text: err?.message || 'خطای شبکه/سرور در تغییر رمز.',
      });
    }
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <LoginPage
            hasToken={hasToken}
            setHasToken={setHasToken}
            refetchMe={refetchMe}
          />
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute hasToken={hasToken}>
            <HomePage
              meData={meData}
              meError={meError}
              meLoading={meLoading}
              todosData={todosData}
              todosError={todosError}
              isBusy={isBusy}
              inputValue={inputValue}
              setInputValue={setInputValue}
              handleAddTodo={handleAddTodo}
              handleDelete={handleDelete}
              handleToggle={handleToggle}
              handleLogout={handleLogout}
              showChangePassword={showChangePassword}
              setShowChangePassword={setShowChangePassword}
              oldPassword={oldPassword}
              setOldPassword={setOldPassword}
              newPassword={newPassword}
              setNewPassword={setNewPassword}
              newPasswordConfirm={newPasswordConfirm}
              setNewPasswordConfirm={setNewPasswordConfirm}
              changePasswordFeedback={changePasswordFeedback}
              handleChangePasswordSubmit={handleChangePasswordSubmit}
            />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
