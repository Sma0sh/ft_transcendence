import React from 'react'
import { IconCloud, IconCloudRain, IconCloudStorm } from '@tabler/icons-react'

function Priority({priority}) {

  const icons = {
    1: <IconCloudStorm size={16} className="text-yellow-400" />,
    2: <IconCloudRain size={16} className="text-blue-400" />,
    3: <IconCloud size={16} className="text-white" />,
  }

  const icon = icons[priority] || icons[3]

  return icon
}
export default Priority