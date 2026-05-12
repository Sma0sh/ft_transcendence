import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"

function EditProfile({ user, setUser }) {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
  })

  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
      })
      setPreview(user.profile_picture)
    }
  }, [user])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    try {
      const token = localStorage.getItem('authToken')

      const body = new FormData()
      body.append('first_name', formData.first_name)
      body.append('last_name', formData.last_name)

      if (image) {
        body.append('profile_picture', image)
      }

      const response = await fetch(`/api/users/${user.id}/`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data))
        setUser(data)
        navigate('/profile')
      } else {
        setErrors(data)
      }
    } catch (err) {
      setErrors({ general: ["Failed to update profile"] })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <h2>Edit Profile</h2>

      <form onSubmit={handleSubmit} encType="multipart/form-data">

        {errors.general && <p>{errors.general}</p>}

        <div>
          <img
            src={preview || "https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg"}
            alt="Profile"
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              objectFit: "cover"
            }}
          />
          <input type="file" accept="image/png, image/jpeg" onChange={handleImageChange} />
        </div>

        <input
          type="text"
          name="first_name"
          value={formData.first_name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="last_name"
          value={formData.last_name}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  )
}

export default EditProfile