import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import AppLayout from '../components/layout/app/App_layout';
import LinkButton from "../components/layout/btn/Button_Link"

function EditProfile({ user, setUser, onLogout }) {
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
    <AppLayout user={user} onLogout={onLogout}>
      <div className="flex flex-col gap-8 max-w-md">

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-100">Edit Profile</h1>
          <LinkButton href="/profile" variant="outline">Cancel</LinkButton>
        </div>

        {errors.general && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} encType="multipart/form-data" className="flex flex-col gap-6">

          <div className="flex flex-col items-center gap-3">
            {preview ? (
              <img
                src={preview || "https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg"}
                alt="Profile"
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  objectFit: "cover"
                }}
                //className="w-24 h-24 rounded-full object-cover border-2 border-slate-700"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-sky-500 border-2 border-slate-700 flex items-center justify-center"></div>
            )}
            <label className="cursor-pointer text-sm text-slate-400 hover:text-slate-200 transition-colors">
              Change photo
              <input
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                First Name
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className="bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                Last Name
              </label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className="bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className=" bg-sky-500 hover:bg-sky-600 text-white font-medium py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>

        </form>
      </div>
    </AppLayout>
  )
}

export default EditProfile