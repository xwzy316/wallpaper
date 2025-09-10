import { BASE_URL } from '@/utils/config.js';

/**
 * 微信登录接口
 * @param {Object} params 请求参数
 * @param {string} params.code 微信登录code
 * @returns {Promise} 返回Promise对象
 */
export const apiWxLogin = (params) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}/api/auth/wxlogin`,
      method: 'POST',
      data: params,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          // 其他状态码 reject
          reject(res.data || { message: '登录失败' });
        }
      },
      fail: (err) => {
        reject({ message: '网络错误，请检查网络连接', detail: err });
      }
    });
  });
};

/**
 * 获取用户信息接口
 * @returns {Promise} 返回Promise对象
 */
export const apiGetUserInfo = () => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}/api/user/info`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${uni.getStorageSync('token')}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // token过期或无效
          uni.removeStorageSync('token');
          reject({ code: 401, message: '登录已过期，请重新登录' });
        } else {
          reject(res.data || { message: '获取用户信息失败' });
        }
      },
      fail: (err) => {
        reject({ message: '网络错误，请检查网络连接', detail: err });
      }
    });
  });
};

/**
 * 更新用户信息接口
 * @param {Object} userInfo 用户信息
 * @param {string} userInfo.nickName 昵称
 * @param {string} userInfo.avatarUrl 头像URL
 * @returns {Promise} 返回Promise对象
 */
export const apiUpdateUserInfo = (userInfo) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}/api/user/update`,
      method: 'POST',
      data: userInfo,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${uni.getStorageSync('token')}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          uni.removeStorageSync('token');
          reject({ code: 401, message: '登录已过期，请重新登录' });
        } else {
          reject(res.data || { message: '更新用户信息失败' });
        }
      },
      fail: (err) => {
        reject({ message: '网络错误，请检查网络连接', detail: err });
      }
    });
  });
};

/**
 * 用户退出登录接口
 * @returns {Promise} 返回Promise对象
 */
export const apiLogout = () => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}/api/auth/logout`,
      method: 'POST',
      header: {
        'Authorization': `Bearer ${uni.getStorageSync('token')}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res.data || { message: '退出登录失败' });
        }
      },
      fail: (err) => {
        reject({ message: '网络错误，请检查网络连接', detail: err });
      }
    });
  });
};

/**
 * 喜欢/取消喜欢壁纸接口
 * @param {Object} params 参数对象
 * @param {string} params.classid 分类ID
 * @param {string} params.wallId 壁纸ID
 * @param {string} params.action 操作类型 ('like'或'unlike')
 * @returns {Promise} 返回Promise对象
 */
export const apiWriteLike = (params) => {
  return new Promise((resolve, reject) => {
	//console.log(params); 
    // 获取token
    const token = uni.getStorageSync('token');
    if (!token) {
      reject({ errCode: 401, message: '用户未登录' });
      return;
    }
    
    uni.request({
      url: `${BASE_URL}/api/wall/like`,
      method: 'POST',
      data: {
        wallpaper_id: params.wallId,
        is_favorite: params.action
      },
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          // 成功响应
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // 未授权，token失效
          uni.removeStorageSync('token');
          reject({ 
            errCode: 401, 
            message: '登录已过期，请重新登录' 
          });
        } else {
          // 其他错误
          reject(res.data || { 
            errCode: res.statusCode || 500, 
            message: '操作失败' 
          });
        }
      },
      fail: (err) => {
        reject({ 
          errCode: -1, 
          message: '网络错误，请检查网络连接', 
          detail: err 
        });
      }
    });
  });
};

/**
 * 记录下载壁纸接口
 * @param {Object} params 参数对象
 * @param {string} params.wallId 壁纸ID
 * @returns {Promise} 返回Promise对象
 */
export const apiWriteDownload = (params) => {
  return new Promise((resolve, reject) => {    
    // 获取token
    const token = uni.getStorageSync('token');
    if (!token) {
      reject({ errCode: 401, message: '用户未登录' });
      return;
    }
    
    uni.request({
      url: `${BASE_URL}/api/wall/download`,
      method: 'POST',
      data: {
        wallpaper_id: params.wallId
      },
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          // 成功响应
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // 未授权，token失效
          uni.removeStorageSync('token');
          reject({ 
            errCode: 401, 
            message: '登录已过期，请重新登录' 
          });
        } else {
          // 其他错误
          reject(res.data || { 
            errCode: res.statusCode || 500, 
            message: '记录下载失败' 
          });
        }
      },
      fail: (err) => {
        reject({ 
          errCode: -1, 
          message: '网络错误，请检查网络连接', 
          detail: err 
        });
      }
    });
  });
};

/**
 * 获取壁纸列表接口
 * @param {Object} params 参数对象
 * @param {number} params.pageNum 当前页码
 * @param {number} params.pageSize 每页数量
 * @param {string} [params.type] 壁纸类型 (可选)
 * @returns {Promise} 返回Promise对象
 */
export const apiGetHistoryList = (params) => {
  return new Promise((resolve, reject) => {
    // 获取token
    const token = uni.getStorageSync('token');
    
    // 构建请求参数
    const requestParams = {
      page_num: params.pageNum,
      page_size: params.pageSize,
	  type: params.type,
    };
    
    uni.request({
      url: `${BASE_URL}/api/wall/records`,
      method: 'POST',
      data: requestParams,
      header: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }) // 如果有token则添加
      },
      success: (res) => {
        if (res.statusCode === 200) {
          // 成功响应
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // 未授权，token失效
          uni.removeStorageSync('token');
          reject({ 
            errCode: 401, 
            message: '登录已过期，请重新登录' 
          });
        } else {
          // 其他错误
          reject(res.data || { 
            errCode: res.statusCode || 500, 
            message: '获取壁纸列表失败' 
          });
        }
      },
      fail: (err) => {
        reject({ 
          errCode: -1, 
          message: '网络错误，请检查网络连接', 
          detail: err 
        });
      }
    });
  });
};


/**
 * 更新壁纸收藏状态接口
 * @param {Object} params 参数对象
 * @param {string} params.wallpaper_id 壁纸ID
 * @returns {Promise} 返回Promise对象
 */
export const apiUpdateFavoriteStatus = (params) => {
  return new Promise((resolve, reject) => {
    // 获取token
    const token = uni.getStorageSync('token');
	
    // 构建请求参数
    const requestParams = {
      wallpaper_id: params.wallpaper_id
    };
    
	//console.log(requestParams);
	
    uni.request({
      url: `${BASE_URL}/api/wall/favorite/status`,
      method: 'POST',
      data: requestParams,
      header: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }) // 如果有token则添加
      },
      success: (res) => {
        if (res.statusCode === 200) {
          // 成功响应
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // 未授权，token失效
          uni.removeStorageSync('token');
          reject({ 
            errCode: 401, 
            message: '登录已过期，请重新登录' 
          });
        } else {
          // 其他错误
          reject(res.data || { 
            errCode: res.statusCode || 500, 
            message: '更新收藏状态失败' 
          });
        }
      },
      fail: (err) => {
        reject({ 
          errCode: -1, 
          message: '网络错误，请检查网络连接', 
          detail: err 
        });
      }
    });
  });
};