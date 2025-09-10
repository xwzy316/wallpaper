<template>
	<view class="userLayout pageBg" v-if="userinfo">
		<!-- 顶部导航栏占位 -->
		<view class="nav-placeholder">
			<view style="font-weight: 700;">个人中心</view>
		</view>

		<!-- 添加间隔容器 -->
		<view class="user-info-container">
			<view class="userInfo">
				<view class="avatar" @click="handleAvatarClick">
					<image v-if="userinfo.avatarUrl" :src="userinfo.avatarUrl" mode="aspectFill"></image>
					<uni-icons v-else type="person" size="50" color="#888"></uni-icons>
					<view v-if="userinfo.nickName" class="avatar-edit-icon">
						<uni-icons type="refresh" size="16" color="#888"></uni-icons>
					</view>
				</view>
				<view class="nickname-container" @click="handleNicknameClick">
					<view class="nickname">{{ userinfo.nickName || '点击头像登录' }}</view>
					<uni-icons v-if="userinfo.nickName" type="compose" size="16" color="#fff"
						class="edit-icon"></uni-icons>
				</view>
			</view>
		</view>

		<!-- 昵称编辑弹窗 -->
		<uni-popup ref="nicknamePopup" type="dialog">
			<uni-popup-dialog mode="input" title="修改昵称" :value="tempNickname" placeholder="请输入新昵称"
				@confirm="updateNickname" @close="cancelUpdate"></uni-popup-dialog>
		</uni-popup>

		<!-- 口令输入弹窗 -->
		<uni-popup ref="codePopup" type="dialog">
			<uni-popup-dialog 
				mode="input" 
				title="输入壁纸ID" 
				placeholder="请输入8位壁纸ID"
				@confirm="handleCodeConfirm" 
				@close="cancelCode"
			></uni-popup-dialog>
		</uni-popup>

		<view class="section">
			<view class="list">
				<!-- 口令取图 (移动到这里) -->
				<view :class="['row', !userinfo.nickName ? 'disabled' : '']" @click="handleCodeClick">
					<view class="left">
						<view class="icon-box key-icon" :class="!userinfo.nickName ? 'disabled-icon' : ''">
							<uni-icons type="paperplane-filled" size="20" :color="userinfo.nickName ? '' : '#ccc'"></uni-icons>
						</view>
						<view class="text" :class="!userinfo.nickName ? 'disabled-text' : ''">口令取图</view>
					</view>
					<view class="right">
						<uni-icons type="right" size="15" :color="userinfo.nickName ? '#aaa' : '#ddd'"></uni-icons>
					</view>
				</view>

				<!-- 我的下载 -->
				<view :class="['row', !userinfo.nickName ? 'disabled' : '']" @click="handleDownloadClick">
					<view class="left">
						<view class="icon-box download-icon" :class="!userinfo.nickName ? 'disabled-icon' : ''">
							<uni-icons type="download-filled" size="20"
								:color="userinfo.nickName ? '' : '#ccc'"></uni-icons>
						</view>
						<view class="text" :class="!userinfo.nickName ? 'disabled-text' : ''">我的下载</view>
					</view>
					<view class="right">
						<view class="text" :class="!userinfo.nickName ? 'disabled-text' : ''">
							{{ userinfo.downloadSize || 0 }}
						</view>
						<uni-icons type="right" size="15" :color="userinfo.nickName ? '#aaa' : '#ddd'"></uni-icons>
					</view>
				</view>

				<!-- 我的收藏 -->
				<view :class="['row', !userinfo.nickName ? 'disabled' : '']" @click="handleFavoriteClick">
					<view class="left">
						<view class="icon-box heart-icon" :class="!userinfo.nickName ? 'disabled-icon' : ''">
							<uni-icons type="heart-filled" size="20"
								:color="userinfo.nickName ? '' : '#ccc'"></uni-icons>
						</view>
						<view class="text" :class="!userinfo.nickName ? 'disabled-text' : ''">我的喜欢</view>
					</view>
					<view class="right">
						<view class="text" :class="!userinfo.nickName ? 'disabled-text' : ''">
							{{ userinfo.favoriteSize || 0 }}
						</view>
						<uni-icons type="right" size="15" :color="userinfo.nickName ? '#aaa' : '#ddd'"></uni-icons>
					</view>
				</view>
			</view>
		</view>


		<view class="section">
			<view class="list">
				<navigator url="/pages/notice/detail?id=653507c6466d417a3718e94b" class="row">
					<view class="left">
						<view class="icon-box notification-icon">
							<uni-icons type="notification-filled" size="20"></uni-icons>
						</view>
						<view class="text">一个公众号</view>
					</view>
					<view class="right">
						<uni-icons type="right" size="15" color="#aaa"></uni-icons>
					</view>
				</navigator>

				<navigator url="/pages/notice/detail?id=6536358ce0ec19c8d67fbe82" class="row">
					<view class="left">
						<view class="icon-box flag-icon">
							<uni-icons type="flag-filled" size="20"></uni-icons>
						</view>
						<view class="text">常见问题</view>
					</view>
					<view class="right">
						<uni-icons type="right" size="15" color="#aaa"></uni-icons>
					</view>
				</navigator>
			</view>
		</view>

		<view class="section" v-if="userinfo.nickName">
			<view class="list">
				<view class="row" @click="logout">
					<view class="left">
						<view class="icon-box logout-icon">
							<uni-icons type="undo" size="20" color="#f44336"></uni-icons>
						</view>
						<view class="text">退出登录</view>
					</view>
					<view class="right">
						<uni-icons type="right" size="15" color="#aaa"></uni-icons>
					</view>
				</view>
			</view>
		</view>

		<!-- 提示信息 -->
		<view class="toast" :class="{show: toast.show}">{{ toast.message }}</view>
	</view>

	<view class="loadingLayout" v-else>
		<view class="nav-placeholder">
			<view style="font-weight: 600;">个人中心</view>
		</view>
		<view class="loading-spinner"></view>
		<view class="loading-text">加载用户信息中...</view>
	</view>
</template>

<script setup>
	import {
		ref
	} from "vue";
	import {
		onShow
	} from "@dcloudio/uni-app";
	import {
		apiWxLogin,
		apiGetUserInfo,
		apiUpdateUserInfo,
		apiLogout
	} from "@/api/user.js";

	import {
		BASE_URL
	} from '@/utils/config.js';

	import UniPopup from '@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue';
	import UniPopupDialog from '@/uni_modules/uni-popup/components/uni-popup-dialog/uni-popup-dialog.vue';

	const userinfo = ref({
		nickName: '',
		avatarUrl: '',
		downloadSize: 0,
		favoriteSize: 0
	});

	const toast = ref({
		show: false,
		message: ''
	});
	const isLoading = ref(true);

	// 使用ref记录初始化状态，避免重复请求
	const hasInitialized = ref(false);

	const nicknamePopup = ref(null);
	const tempNickname = ref(''); // 临时存储编辑中的昵称
	const codePopup = ref(null); // 口令输入弹窗引用

	// 确保头像 URL 是完整路径
	const ensureFullAvatarUrl = (url) => {
		if (!url) return '';
		// 如果已经是完整 URL，直接返回
		if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image')) {
			return url;
		}
		// 否则加上 BASE_URL
		return `${BASE_URL}${url.startsWith('/') ? url : '/' + url}`;
	};

	// 显示提示
	const showToast = (message, duration = 2000) => {
		toast.value.message = message;
		toast.value.show = true;
		setTimeout(() => {
			toast.value.show = false;
		}, duration);
	};


	// 初始化用户信息
	const initUser = async () => {
		//console.log(999);
		// 避免重复请求
		if (hasInitialized.value) return;
		//console.log(444);
		try {
			const token = uni.getStorageSync('token');
			// 无token直接返回
			if (!token) {
				isLoading.value = false;
				return;
			}
			//console.log(555);
			const res = await apiGetUserInfo();
			//console.log(666);
			//console.log(res);
			if (res.code === 200) {
				// 确保头像 URL 是完整路径
				res.data.avatarUrl = ensureFullAvatarUrl(res.data.avatarUrl);
				
				//console.log(res.data);
				// 更新响应式数据
				userinfo.value = res.data;

				// 持久化存储
				uni.setStorageSync('userinfo', res.data);

				// 标记已初始化
				hasInitialized.value = true;
			} else {
				// token失效处理
				handleTokenExpired();
				//console.log(777);
			}
			//console.log(888);
		} catch (error) {
			console.error('初始化用户信息失败:', error);
			showToast('加载失败');
		} finally {
			isLoading.value = false;
		}
	};

	const handleTokenExpired = () => {
	  uni.removeStorageSync('token');
	  uni.removeStorageSync('userinfo');
	  userinfo.value = {};
	  hasInitialized.value = false;
	};

	const wxLogin = async () => {
		try {
			const loginRes = await new Promise((resolve, reject) => {
				uni.login({
					provider: 'weixin',
					success: resolve,
					fail: reject
				});
			});

			if (loginRes.code) {
				const res = await apiWxLogin({
					code: loginRes.code
				});
				//console.log(res);
				if (res.code === 200 && res.data) {
					// 确保头像 URL 是完整路径
					res.data.user.avatarUrl = ensureFullAvatarUrl(res.data.user.avatarUrl);

					// 保存token和完整的用户信息
					uni.setStorageSync('token', res.data.token);
					uni.setStorageSync('userinfo', res.data.user);
					// 标记已初始化
					hasInitialized.value = true;

					// 直接更新用户信息状态
					userinfo.value = {
						...res.data.user,
						// 确保默认值
						downloadSize: res.data.user.downloadSize || 0,
						favoriteSize: res.data.user.favoriteSize || 0
					};
					//console.log(userinfo.value);
					showToast('登录成功');
				} else {
					showToast(res.message || '登录失败');
				}
			} else {
				showToast('获取微信登录码失败');
			}
		} catch (error) {
			showToast('登录失败，请重试');
		}
	};

	// 处理头像点击
	const handleAvatarClick = () => {
		if (!userinfo.value.nickName) {
			wxLogin();
			return;
		}

		uni.chooseImage({
			count: 1,
			sizeType: ['compressed'],
			sourceType: ['album', 'camera'],
			success: async (res) => {
				const tempFilePaths = res.tempFilePaths;
				showToast('正在上传头像...');

				try {
					const uploadRes = await uni.uploadFile({
						url: `${BASE_URL}/api/user/upload-avatar`,
						filePath: tempFilePaths[0],
						name: 'avatar',
						header: {
							'Authorization': 'Bearer ' + uni.getStorageSync('token')
						}
					});

					// 解析响应数据
					let data;
					try {
						data = JSON.parse(uploadRes.data);
					} catch (error) {
						//console.error('解析响应失败:', error, '原始响应:', uploadRes);
						showToast('服务器响应格式错误');
						return;
					}

					if (data.code === 200) {
						// 确保头像 URL 是完整路径
						const fullAvatarUrl = ensureFullAvatarUrl(data.data.avatar_url);

						// 获取当前用户信息
						const currentUser = uni.getStorageSync('userinfo') || {};

						// 使用与登录成功相同的方式更新用户信息
						userinfo.value = {
							...currentUser, // 保留原有用户信息
							avatarUrl: fullAvatarUrl, // 更新头像URL
							// 确保默认值（如果存在）
							downloadSize: currentUser.downloadSize || 0,
							favoriteSize: currentUser.favoriteSize || 0
						};

						// 保存到本地存储
						uni.setStorageSync('userinfo', userinfo.value);

						// 通知其他组件更新（可选）
						uni.$emit('user-info-updated', userinfo.value);

						showToast('头像更新成功');
					} else {
						showToast(data.message || '头像上传失败');
					}
				} catch (error) {
					console.error('上传头像失败:', error);
					showToast('头像上传失败: ' + (error.message || '网络错误'));
				}
			}
		});
	};

	// 处理昵称点击
	const handleNicknameClick = () => {
		if (!userinfo.value.nickName) {
			// 未登录时点击昵称区域，触发登录
			wxLogin();
			return;
		}

		// 设置临时昵称用于编辑
		tempNickname.value = userinfo.value.nickName;
		// 打开昵称编辑弹窗
		nicknamePopup.value.open();
	};

	// 更新昵称
	const updateNickname = async (newNickname) => {
		if (!newNickname || newNickname.trim() === '') {
			showToast('昵称不能为空');
			return;
		}

		if (newNickname.length > 20) {
			showToast('昵称不能超过20个字符');
			return;
		}

		try {
			//showToast('正在更新昵称...');
			const res = await apiUpdateUserInfo({
				nickName: newNickname
			});
			//console.log(res);
			if (res.code === 200) {
				// 更新本地用户信息
				userinfo.value = {
					...userinfo.value,
					nickName: newNickname
				};

				uni.setStorageSync('userinfo', userinfo.value);
			} else {
				showToast(res.message || '昵称更新失败');
			}
		} catch (error) {
			console.error('更新昵称失败:', error);
			showToast('昵称更新失败');
		} finally {
			nicknamePopup.value.close();
		}
	};

	// 取消更新
	const cancelUpdate = () => {
		nicknamePopup.value.close();
	};

	// 处理口令点击
	const handleCodeClick = () => {
		if (!userinfo.value.nickName) {
			showToast('请先登录');
			return;
		}
		codePopup.value.open();
	};

	// 处理口令确认
	const handleCodeConfirm = (code) => {
		// 处理输入两边的空格
		const trimmedCode = code.trim();
		
		// 验证壁纸ID格式 (8位字母数字)
		if(!trimmedCode || !/^[a-zA-Z0-9]{8}$/.test(trimmedCode)) {
			showToast('请输入正确的壁纸ID');
			return;
		}
		
		// 跳转到预览页
		uni.navigateTo({
			url: `/pages/preview/preview?id=${trimmedCode}&type=share`
		});
		
		codePopup.value.close();
	};

	// 取消口令输入
	const cancelCode = () => {
		codePopup.value.close();
	};

	// 退出登录
	const logout = async () => {
		try {
			showToast('正在退出...');
			await apiLogout();

			// 清除本地存储
			uni.removeStorageSync('token');
			uni.removeStorageSync('userinfo');

			// 重置用户信息
			userinfo.value = {
				nickName: '',
				avatarUrl: '',
				downloadSize: 0,
				favoriteSize: 0
			};

			showToast('已退出登录');
		} catch (error) {
			//console.error('退出登录失败:', error);
			showToast('退出失败，请重试');
		}
	};

	// 处理下载点击
	const handleDownloadClick = () => {
		if (!userinfo.value.nickName) {
			showToast('请先登录');
			return;
		}
		uni.navigateTo({
			url: '/pages/classlist/classlist?name=我的下载&type=download'
		});
	};

	// 处理收藏点击
	const handleFavoriteClick = () => {
		if (!userinfo.value.nickName) {
			showToast('请先登录');
			return;
		}
		uni.navigateTo({
			url: '/pages/classlist/classlist?name=我的喜欢&type=favorite'
		});
	};

	onShow(() => {
		const token = uni.getStorageSync('token');
		const storedUser = uni.getStorageSync('userinfo');

		// 场景1: 无token -> 未登录状态
		if (!token) {
			//console.log(111);
			userinfo.value = {};
			return;
		}
		//console.log(hasInitialized.value);
		// 场景2: 有token但未初始化过用户信息
		if (!hasInitialized.value) {
			//console.log(222);
			initUser();
			return;
		}

		// 场景3: 已初始化但本地存储有用户信息 -> 同步更新
		if (storedUser && storedUser.nickName) {
			//console.log(333);
			userinfo.value = storedUser;
		}
	});
</script>

<style lang="scss" scoped>
	.userLayout {
		padding-top: 0px;
		//background: linear-gradient(180deg, #f5f7fa 0%, #e4edf9 100%);
		min-height: 100vh;
		padding-bottom: 30px;
	}

	.nav-placeholder {
		height: 80px;
		//background: linear-gradient(90deg, #4a6bff, #6a11cb);
		padding-top: 30px;
		color: white;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 18px;
		font-weight: 500;
		position: relative;
		box-shadow: 0 2px 10px rgba(106, 17, 203, 0.15);
		z-index: 10;
		/* 提高层级确保在渐变背景上方 */
	}

	.userInfo::before {
		content: '';
		position: absolute;
		height: 180px;
		/* 增加高度 */
		top: -20px;
		left: 0;
		right: 0;
		height: 160px;
		//background: linear-gradient(90deg, #4a6bff, #6a11cb);
		border-radius: 0 0 20px 20px;
		z-index: -1;
	}

	.userInfo {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 15px;
		padding-left: 20px;
		padding-right: 20px;
		padding-bottom: 0px;
		position: relative;
		z-index: 2;
	}


	.avatar {
		position: relative;
		width: 100px;
		height: 100px;
		margin-bottom: 15px;
		/* 增加头像与昵称间距 */
		border-radius: 50%;
		overflow: hidden;
		border: 3px solid white;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
		background: #e0e0e0;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
	}

	.avatar image {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.avatar-edit-icon {
		position: absolute;
		bottom: 0;
		right: 0;
		width: 30px;
		height: 30px;
		background: rgba(0, 0, 0, 0.5);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 2px solid white;
	}

	.nickname {
		padding: 8px 20px;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.15);
		backdrop-filter: blur(5px);
		max-width: 80%;
		text-overflow: ellipsis;
	}

	/* 优化昵称显示区域 */
	.nickname-container {
		display: flex;
		align-items: center;
		justify-content: center;
		max-width: 90vw;
		/* 使用视口宽度单位 */
		margin-top: 10px;
		padding: 0 20px;
		box-sizing: border-box;
	}

	.nickname {
		padding: 8px 20px;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.15);
		backdrop-filter: blur(5px);
		white-space: nowrap;
		/* 防止换行 */
		overflow: visible;
		/* 允许内容溢出 */
		text-overflow: clip;
		/* 不使用省略号 */
		max-width: 100%;
		/* 最大宽度为容器宽度 */
		flex-shrink: 0;
		/* 防止文本收缩 */
		position: relative;
		z-index: 1;
	}

	.edit-icon {
		margin-left: 8px;
		opacity: 0.7;
		transition: all 0.3s ease;
		flex-shrink: 0;
		/* 防止图标收缩 */
	}

	/* 昵称过长时的处理 */
	.nickname-container:active .nickname {
		background: rgba(255, 255, 255, 0.25);
		z-index: 10;
		/* 提高层级 */
	}

	.nickname-container:active .edit-icon {
		transform: scale(1.1);
		opacity: 1;
	}

	/* 添加昵称提示效果 */
	.nickname-container:active::after {
		content: attr(data-nickname);
		position: absolute;
		top: 100%;
		left: 50%;
		transform: translateX(-50%);
		background: rgba(0, 0, 0, 0.8);
		color: white;
		padding: 8px 16px;
		border-radius: 10px;
		white-space: nowrap;
		z-index: 20;
		margin-top: 10px;
		font-size: 14px;
		animation: fadeIn 0.3s ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(-10px);
		}

		to {
			opacity: 1;
			transform: translateX(-50%) translateY(0);
		}
	}

	.section {
		background: white;
		border-radius: 16px;
		margin: 20px 15px;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
		overflow: hidden;
	}

	.list {
		padding: 5px 0;
	}

	.row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 12px 20px;
		/* 减小行高度 */
		border-bottom: 1px solid #f0f0f0;
		transition: background 0.2s;
	}

	.row:active {
		background: #f9f9f9;
	}

	.row:last-child {
		border-bottom: none;
	}

	.left {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.icon-box {
		width: 40px;
		height: 40px;
		border-radius: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.download-icon {
		background: rgba(74, 107, 255, 0.15);
		color: #4a6bff;
	}

	.star-icon {
		background: rgba(255, 193, 7, 0.15);
		color: #ffc107;
	}

	.notification-icon {
		background: rgba(33, 150, 243, 0.15);
		color: #2196f3;
	}

	.flag-icon {
		background: rgba(76, 175, 80, 0.15);
		color: #4caf50;
	}

	.settings-icon {
		background: rgba(156, 39, 176, 0.15);
		color: #9c27b0;
	}

	.logout-icon {
		background: rgba(244, 67, 54, 0.15);
		color: #f44336;
	}

	.text {
		font-size: 17px;
		color: #333;
	}

	.right {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.badge {
		background: #ff3b30;
		color: white;
		font-size: 12px;
		min-width: 20px;
		height: 20px;
		border-radius: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 6px;
	}

	.loadingLayout {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		height: 80vh;
	}

	.loading-spinner {
		width: 50px;
		height: 50px;
		border: 4px solid rgba(106, 17, 203, 0.1);
		border-top: 4px solid #6a11cb;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	.loading-text {
		margin-top: 20px;
		color: #666;
	}

	.toast {
		position: fixed;
		bottom: 50px;
		left: 50%;
		transform: translateX(-50%);
		background: rgba(0, 0, 0, 0.7);
		color: white;
		padding: 12px 24px;
		border-radius: 25px;
		z-index: 1000;
		opacity: 0;
		transition: opacity 0.3s;
	}

	.toast.show {
		opacity: 1;
	}

	@keyframes spin {
		0% {
			transform: rotate(0deg);
		}

		100% {
			transform: rotate(360deg);
		}
	}

	/* 添加口令图标样式 */
	.key-icon {
		background: rgba(64, 158, 255, 0.15);
		color: #409eff;
	}

	.disabled-icon.key-icon {
		background: rgba(204, 204, 204, 0.15);
	}
</style>