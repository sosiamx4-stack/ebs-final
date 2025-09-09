export default function TestPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Test Page
        </h1>
        <p className="text-lg text-gray-600">
          This is a simple test page to verify the setup is working.
        </p>
        <div className="mt-8">
          <a
            href="/auth/login"
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
          >
            Go to Admin Login
          </a>
        </div>
      </div>
    </div>
  );
}
