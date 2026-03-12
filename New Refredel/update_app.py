import re

with open('frontend/src/App.jsx', 'r') as f:
    content = f.read()

# Add import
if 'import AdminDashboard from' not in content:
    content = content.replace('import AdminUserManagement', 'import AdminDashboard from \'./pages/AdminDashboard\';\nimport AdminUserManagement')

# Replace component
pattern = r'<Route path="/admin/dashboard" element=\{\s*<ProtectedRoute roleRequired="admin">\s*\{/\* Reusing StudentDashboard placeholder for demo purposes \*/\}\s*<StudentDashboard />\s*</ProtectedRoute>\s*\} />'
replacement = '''<Route path="/admin/dashboard" element={
            <ProtectedRoute roleRequired="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />'''

content = re.sub(pattern, replacement, content)

with open('frontend/src/App.jsx', 'w') as f:
    f.write(content)
