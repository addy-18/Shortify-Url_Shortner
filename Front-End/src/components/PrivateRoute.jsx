// This will prevent non-authenticated users from accessing this route
import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"

function PrivateRoute({ children }) {
  const { accessToken } = useSelector((state) => state.auth)

  if (accessToken !== null) {
    return children
  } else {
    return <Navigate to="/auth" />
  }
}

export default PrivateRoute