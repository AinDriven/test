const test = require("node:test");
const assert = require("node:assert/strict");

// ==================== IMPLEMENTATION ====================

function createLoginService() {
  const defaultAccount = {
    email: "admin@rikkei.edu.vn",
    password: "123456",
    role: "ADMIN",
  };

  async function login({ email = "", password = "" } = {}) {
    const trimmedEmail = String(email).trim();
    const rawPassword = String(password);

    if (!trimmedEmail || !rawPassword) {
      return {
        success: false,
        message: "Vui lòng nhập đầy đủ email và mật khẩu",
      };
    }

    if (rawPassword.length < 6) {
      return {
        success: false,
        message: "Mật khẩu phải có ít nhất 6 ký tự",
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 15));

    if (
      trimmedEmail !== defaultAccount.email ||
      rawPassword !== defaultAccount.password
    ) {
      return {
        success: false,
        message: "Sai tài khoản hoặc mật khẩu",
      };
    }

    return {
      success: true,
      message: "Đăng nhập thành công",
      user: {
        email: defaultAccount.email,
        role: defaultAccount.role,
      },
    };
  }

  return { login };
}

function renderLoginPage({ title = "Đăng nhập hệ thống", error = "" } = {}) {
  return `
    <main class="login-page">
      <h1>${title}</h1>
      ${error ? `<p class="error">${error}</p>` : ""}
      <form id="login-form">
        <input name="email" type="email" placeholder="Email" />
        <input name="password" type="password" placeholder="Mật khẩu" />
        <button type="submit">Đăng nhập</button>
      </form>
    </main>
  `.trim();
}

// ==================== UNIT TESTS ====================

test("[PASS 1] Báo lỗi khi bỏ trống email và mật khẩu", async () => {
  const auth = createLoginService();
  const result = await auth.login({ email: "", password: "" });

  assert.equal(result.success, false);
  assert.equal(result.message, "Vui lòng nhập đầy đủ email và mật khẩu");
});

test("[PASS 2] Đăng nhập thành công với tài khoản đúng", async () => {
  const auth = createLoginService();
  const result = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123456",
  });

  assert.equal(result.success, true);
  assert.equal(result.user.email, "admin@rikkei.edu.vn");
});

test("[FAIL 1] Sai message khi sai tài khoản", async () => {
  const auth = createLoginService();
  const result = await auth.login({
    email: "wrong@rikkei.edu.vn",
    password: "wrongpassword",
  });

  assert.equal(result.success, false);
  assert.equal(result.message, "Sai tài khoản hoặc mật khẩu");
});

test("[FAIL 2] Sai rule độ dài mật khẩu (6 vs 8)", async () => {
  const auth = createLoginService();
  const result = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123",
  });

  assert.equal(result.success, false);
  assert.equal(result.message, "Mật khẩu phải có ít nhất 6 ký tự");
});

test("[FAIL 3] Sai role trả về khi đăng nhập thành công", async () => {
  const auth = createLoginService();
  const result = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123456",
  });

  assert.equal(result.success, true);
  assert.equal(result.user.role, "ADMIN");
});

test("[FAIL 4] Quên await promise bất đồng bộ", async () => {
  const auth = createLoginService();
  const pending = await auth.login({
    email: "admin@rikkei.edu.vn",
    password: "123456",
  });
  assert.equal(pending.success, true);
});

module.exports = { createLoginService, renderLoginPage };
