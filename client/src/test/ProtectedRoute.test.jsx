import { describe, it, expect } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute, { AdminRoute } from "../components/ProtectedRoute";
import { renderWithProviders, makeAuth, ADMIN_USER } from "./helpers";

const Protected = () => <div>protected content</div>;
const Admin = () => <div>admin content</div>;
const Login = () => <div>login page</div>;
const Home = () => <div>home page</div>;

function renderProtected(auth) {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/protected" element={<ProtectedRoute><Protected /></ProtectedRoute>} />
    </Routes>,
    { auth, route: "/protected" }
  );
}

function renderAdmin(auth) {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
    </Routes>,
    { auth, route: "/admin" }
  );
}

describe("ProtectedRoute", () => {
  it("shows spinner while loading", () => {
    renderProtected(makeAuth({ loading: true, user: null }));
    // Spinner renders as a div with the spin animation — no text content to assert,
    // but protected content must NOT appear
    expect(screen.queryByText("protected content")).not.toBeInTheDocument();
  });

  it("redirects to /login when not authenticated", () => {
    renderProtected(makeAuth({ user: null, loading: false }));
    expect(screen.getByText("login page")).toBeInTheDocument();
    expect(screen.queryByText("protected content")).not.toBeInTheDocument();
  });

  it("renders children when authenticated", () => {
    renderProtected(makeAuth({ loading: false }));
    expect(screen.getByText("protected content")).toBeInTheDocument();
  });
});

describe("AdminRoute", () => {
  it("redirects to /login when not authenticated", () => {
    renderAdmin(makeAuth({ user: null, loading: false }));
    expect(screen.getByText("login page")).toBeInTheDocument();
  });

  it("redirects to / when user is not admin", () => {
    renderAdmin(makeAuth({ loading: false, isAdmin: false }));
    expect(screen.getByText("home page")).toBeInTheDocument();
    expect(screen.queryByText("admin content")).not.toBeInTheDocument();
  });

  it("renders children when user is admin", () => {
    renderAdmin(makeAuth({ loading: false, user: ADMIN_USER, isAdmin: true }));
    expect(screen.getByText("admin content")).toBeInTheDocument();
  });
});
