<template>
	<view class="preview" v-if="currentInfo">
		<swiper circular :current="currentIndex" @change="swiperChange">
			<swiper-item v-for="(item,index) in classList" :key="item._id">
				<image v-if="readImgs.includes(index)" @click="handleImageClick($event, item)"
					@touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd"
					:src="item.lossless_picurl" mode="aspectFill">
				</image>

				<!-- 套图切换指示器 -->
				<view v-if="item.group_id && !showAlbumPreview && showAlbumIndicator" class="album-indicator"
					:class="{'top': isSwipingUp, 'bottom': isSwipingDown}">
					{{currentInfo.currentAlbumIndex + 1}} / {{currentInfo.album.length}}
				</view>
			</swiper-item>
		</swiper>

		<!-- 套图预览面板 -->
		<view class="album-mask" v-if="showAlbumPreview" @click="showAlbumPreview = false">
			<view class="album-preview" @click.stop @touchmove.stop.prevent>
				<scroll-view scroll-y class="album-list" :style="{height: previewHeight + 'px'}">
					<view v-for="(img, imgIndex) in currentAlbum" :key="imgIndex" class="album-item"
						:class="{active: imgIndex === currentAlbumIndex}" @click="selectAlbumImage(imgIndex)">
						<image :src="img.small_picurl" mode="aspectFill"></image>
					</view>
				</scroll-view>
			</view>
		</view>

		<view class="mask" v-if="maskState">
			<!-- #ifndef MP-TOUTIAO -->
			<view class="goBack" @click="goBack" :style="{top:getStatusBarHeight()+'px'}">
				<uni-icons type="back" color="#fff" size="20"></uni-icons>
			</view>
			<!-- #endif -->

			<view class="count">{{currentIndex+1}} / {{classList.length}}</view>
			<view class="time">
				<uni-dateformat :date="new Date()" format="hh:mm"></uni-dateformat>
			</view>
			<view class="date">
				<uni-dateformat :date="new Date()" format="MM月dd日"></uni-dateformat>
			</view>
			<view class="footer">
				<view class="box" @click="clickInfo">
					<uni-icons type="info" size="28"></uni-icons>
					<view class="text">信息</view>
				</view>

				<view class="box" @click="clickLike">
					<uni-icons :type="isLiked?'heart-filled':'heart'" :color="isLiked?'#ff0000':''"
						size="28"></uni-icons>
					<view class="text">喜欢</view>
				</view>

				<view class="box" @click="clickDownload">
					<uni-icons type="download" size="23"></uni-icons>
					<view class="text">下载</view>
				</view>
			</view>
		</view>

		<uni-popup ref="infoPopup" type="bottom">
			<view class="infoPopup">
				<view class="popHeader">
					<view></view>
					<view class="title">壁纸信息</view>
					<view class="close" @click="clickInfoClose">
						<uni-icons type="closeempty" size="18" color="#999"></uni-icons>
					</view>
				</view>
				<scroll-view scroll-y>
					<view class="content">
						<view class="row">
							<view class="label">壁纸ID：</view>
							<text selectable class="value">{{currentInfo._id}}</text>
						</view>
						<view class="row">
							<view class="label">发布者：</view>
							<text class="value">{{currentInfo.nickname}}</text>
						</view>

						<view class="row">
							<text class="label">摘要：</text>
							<view class='value'>
								{{currentInfo.description}}
							</view>
						</view>

						<view class="row">
							<text class="label">标签：</text>
							<view class='value tabs'>
								<view class="tab" v-for="tab in currentInfo.tags" :key="tab">
									{{tab}}
								</view>
							</view>
						</view>

						<!-- 新增套图信息 -->
						<view class="row" v-if="currentInfo.group_id">
							<text class="label">套图：</text>
							<view class='value'>
								此壁纸是套图的一部分，点击右侧区域可查看完整套图
							</view>
						</view>

						<view class="copyright">
							声明：本图片来用户投稿，非商业使用，用于免费学习交流，如侵犯了您的权益，您可以拷贝壁纸ID举报至平台，邮箱1940728253@qq.com，管理将删除侵权壁纸，维护您的权益。
						</view>

						<view class="safe-area-inset-bottom"></view>
					</view>
				</scroll-view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
	import {
		ref,
		computed
	} from 'vue';
	import {
		onLoad,
		onShareAppMessage,
		onShareTimeline
	} from "@dcloudio/uni-app";
	import {
		getStatusBarHeight
	} from "@/utils/system.js";
	import {
		apiGetClassListByImageId,
		apiGetAlbum
	} from "@/api/apis.js";
	import {
		apiWriteLike,
		apiWriteDownload,
		apiUpdateFavoriteStatus
	} from "@/api/user.js";

	const maskState = ref(true);
	const infoPopup = ref(null);
	const classList = ref([]);
	const currentId = ref(null);
	const currentIndex = ref(0);
	const currentInfo = ref(null);
	const readImgs = ref([]);
	const isLiked = ref(false);
	const favoriteCache = ref({});

	// 套图相关状态
	const showAlbumPreview = ref(false);
	const currentAlbum = ref([]); // 当前套图的图片列表
	const currentAlbumIndex = ref(0); // 当前套图内选中的图片索引
	const previewHeight = ref(600); // 预览面板高度，默认值

	// 新增：触摸事件状态
	const touchStartY = ref(0);
	const touchStartX = ref(0);
	const isSwiping = ref(false);
	const isSwipingUp = ref(false);
	const isSwipingDown = ref(false);
	const showAlbumIndicator = ref(false);

	const isLoggedIn = computed(() => !!uni.getStorageSync('token'));

	const storgClassList = uni.getStorageSync("storgClassList") || [];
	classList.value = storgClassList.map(item => {
		return {
			...item,
			album: [], // 初始化套图数据
			currentAlbumIndex: 0 // 当前套图索引
		}
	});

	const updateFavoriteStatus = async () => {
		if (!isLoggedIn.value) {
			isLiked.value = false;
			return;
		}

		const wallId = currentInfo.value._id;

		// 检查本地缓存
		if (favoriteCache.value[wallId] !== undefined) {
			isLiked.value = favoriteCache.value[wallId];
			return;
		}

		// 从服务端获取
		try {
			uni.showLoading({
				title: '加载中...',
				mask: false
			});
			const res = await apiUpdateFavoriteStatus({
				wallpaper_id: wallId
			});

			if (res.errCode === 0) {
				favoriteCache.value[wallId] = res.data.is_favorite;
				isLiked.value = res.data.is_favorite;
				currentInfo.value.user_liked = res.data.is_favorite;
			}
		} catch (error) {
			isLiked.value = false;
		} finally {
			uni.hideLoading();
		}
	};

	onLoad(async (e) => {
		currentId.value = e.id;
		if (e.type == 'share') {
			let res = await apiGetClassListByImageId({
				wallpaper_id: currentId.value,
				page_size: 12
			});
			classList.value = res.data.list.map(item => {
				return {
					...item,
					album: [], // 初始化套图数据
					currentAlbumIndex: 0 // 当前套图索引
				}
			});
		}
		currentIndex.value = classList.value.findIndex(item => item._id == currentId.value);
		currentInfo.value = classList.value[currentIndex.value];
		await updateFavoriteStatus();
		readImgsFun();

		// 计算预览面板高度 - 使用95%屏幕高度
		const windowInfo = uni.getWindowInfo();
		previewHeight.value = windowInfo.windowHeight * 0.95;
	});

	// 处理图片点击
	const handleImageClick = (e, item) => {
		// 计算点击位置（右侧1/4区域）
		const windowInfo = uni.getWindowInfo();
		const screenWidth = windowInfo.windowWidth;
		const clickX = e.detail.x;

		// 如果在右侧1/4区域且是套图
		if (clickX > screenWidth * 0.75 && item.group_id) {
			openAlbumPreview(item);
		} else {
			// 其他区域保持原有功能
			maskChange();
		}
	}

	// 打开套图预览
	const openAlbumPreview = async (item) => {
		// 如果已经加载过该套图
		if (item.album && item.album.length > 0) {
			currentAlbum.value = item.album;
			currentAlbumIndex.value = item.currentAlbumIndex || 0;
			showAlbumPreview.value = true;
			return;
		}

		// 显示加载状态
		uni.showLoading({
			title: '加载套图中...'
		});

		try {
			// 获取套图数据
			const res = await apiGetAlbum({
				group_id: item.group_id
			});
			if (res.errCode === 0 && res.data.list && res.data.list.length > 0) {
				// 处理套图数据
				const albumData = res.data.list.map(img => ({
					...img
				}));

				// 更新当前项
				item.album = albumData;
				item.currentAlbumIndex = 0;

				// 设置预览数据
				currentAlbum.value = albumData;
				currentAlbumIndex.value = 0;
				showAlbumPreview.value = true;

				// 更新当前图片为套图第一张
				if (item._id === currentInfo.value._id) {
					currentInfo.value = {
						...item
					};
				}
			} else {
				uni.showToast({
					title: '套图加载失败',
					icon: 'none'
				});
			}
		} catch (error) {
			uni.showToast({
				title: '套图加载失败',
				icon: 'none'
			});
		} finally {
			uni.hideLoading();
		}
	}

	// 选择套图中的图片
	const selectAlbumImage = (index) => {
		currentAlbumIndex.value = index;

		// 更新当前项
		const currentItem = classList.value[currentIndex.value];
		if (currentItem.album && currentItem.album.length > index) {
			currentItem.currentAlbumIndex = index;

			// 更新当前显示的图片
			currentItem.lossless_picurl = currentItem.album[index].lossless_picurl;

			// 更新当前信息
			currentInfo.value = {
				...currentItem
			};
		}

		// 关闭预览
		showAlbumPreview.value = false;
	}

	// 新增：触摸开始
	const onTouchStart = (e) => {
		touchStartY.value = e.touches[0].clientY;
		touchStartX.value = e.touches[0].clientX;
		isSwiping.value = false;
		isSwipingUp.value = false;
		isSwipingDown.value = false;
		showAlbumIndicator.value = false;
	};

	// 新增：触摸移动
	const onTouchMove = (e) => {
		if (showAlbumPreview.value || !currentInfo.value.group_id) return;

		const touchY = e.touches[0].clientY;
		const touchX = e.touches[0].clientX;
		const deltaY = touchY - touchStartY.value;
		const deltaX = touchX - touchStartX.value;

		// 判断是否为垂直滑动（垂直滑动距离大于水平滑动距离）
		if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 10) {
			isSwiping.value = true;
			e.preventDefault();

			// 显示指示器
			showAlbumIndicator.value = true;

			// 设置滑动方向
			isSwipingUp.value = deltaY < 0;
			isSwipingDown.value = deltaY > 0;
		}
	};

	// 新增：触摸结束
	const onTouchEnd = (e) => {
		if (!isSwiping.value || showAlbumPreview.value || !currentInfo.value.group_id) {
			// 重置状态
			isSwiping.value = false;
			showAlbumIndicator.value = false;
			return;
		}

		const touchEndY = e.changedTouches[0].clientY;
		const deltaY = touchEndY - touchStartY.value;

		// 滑动阈值（50像素）
		if (Math.abs(deltaY) > 50) {
			// 向上滑动（切换到下一张）
			if (deltaY < 0) {
				switchToNextInAlbum(true);
			}
			// 向下滑动（切换到上一张）
			else {
				switchToNextInAlbum(false);
			}
		}

		// 重置状态
		setTimeout(() => {
			isSwiping.value = false;
			showAlbumIndicator.value = false;
		}, 500);
	};

	// 新增：切换到套图中的上一张或下一张
	const switchToNextInAlbum = (isNext) => {
		const currentItem = currentInfo.value;
		if (!currentItem.album || currentItem.album.length === 0) return;

		let newIndex = currentItem.currentAlbumIndex;
		const albumLength = currentItem.album.length;

		if (isNext) {
			newIndex = (newIndex + 1) % albumLength;
		} else {
			newIndex = (newIndex - 1 + albumLength) % albumLength;
		}

		// 更新当前项
		currentItem.currentAlbumIndex = newIndex;
		currentItem.lossless_picurl = currentItem.album[newIndex].lossless_picurl;

		// 更新当前信息
		currentInfo.value = {
			...currentItem
		};

		// 更新当前套图索引
		currentAlbumIndex.value = newIndex;

		// 更新classList中的当前项
		classList.value[currentIndex.value] = {
			...currentItem
		};
	};

	const swiperChange = (e) => {
		currentIndex.value = e.detail.current;
		currentInfo.value = classList.value[currentIndex.value];

		// 关闭套图预览
		showAlbumPreview.value = false;

		// 重置滑动状态
		isSwiping.value = false;
		showAlbumIndicator.value = false;

		updateFavoriteStatus();
		readImgsFun();
	};

	const clickInfo = () => {
		infoPopup.value.open();
	};

	const clickInfoClose = () => {
		infoPopup.value.close();
	};

	const clickLike = async () => {
		if (!isLoggedIn.value) {
			uni.showToast({
				title: "请先登录",
				icon: "none",
				duration: 2000
			});
			return;
		}

		try {
			uni.showLoading({
				title: "处理中..."
			});
			const {
				_id: wallId
			} = currentInfo.value;
			const action = !isLiked.value;

			let res = await apiWriteLike({
				wallId,
				action
			});

			if (res.errCode === 0) {
				favoriteCache.value[wallId] = action;
				isLiked.value = action;
				currentInfo.value.user_liked = action;

				classList.value[currentIndex.value] = currentInfo.value;
				uni.setStorageSync("storgClassList", classList.value);

				const userinfo = uni.getStorageSync('userinfo') || {};
				if (action) {
					userinfo.favoriteSize = (userinfo.favoriteSize || 0) + 1;
				} else {
					userinfo.favoriteSize = Math.max(0, (userinfo.favoriteSize || 0) - 1);
				}
				uni.setStorageSync('userinfo', userinfo);
				uni.$emit('user-info-updated', userinfo);

				uni.showToast({
					title: action ? "已添加喜欢" : "已取消喜欢",
					icon: "success"
				});
			} else {
				uni.showToast({
					title: res.message || "操作失败",
					icon: "none"
				});
			}
		} catch (error) {
			uni.showToast({
				title: "操作失败",
				icon: "none"
			});
		} finally {
			uni.hideLoading();
		}
	};

	const maskChange = () => {
		maskState.value = !maskState.value;
	};

	const goBack = () => {
		uni.navigateBack({
			fail: (err) => {
				uni.reLaunch({
					url: "/pages/index/index"
				});
			}
		});
	};

	const clickDownload = async () => {
		// #ifdef H5
		uni.showModal({
			content: "请长按保存壁纸",
			showCancel: false
		});
		// #endif

		// #ifndef H5
		if (!isLoggedIn.value) {
			uni.showToast({
				title: "请先登录",
				icon: "none",
				duration: 2000
			});
			return;
		}

		try {
			uni.showLoading({
				title: "下载中...",
				mask: true
			});
			const {
				_id: wallId
			} = currentInfo.value;

			uni.getImageInfo({
				src: currentInfo.value.original_picurl,
				success: async (res) => {
					uni.saveImageToPhotosAlbum({
						filePath: res.path,
						success: async () => {
							uni.showToast({
								title: "保存成功，请到相册查看",
								icon: "none"
							});

							// 更新记数
							classList.value[currentIndex.value] = currentInfo.value;
							uni.setStorageSync("storgClassList", classList.value);

							const userinfo = uni.getStorageSync('userinfo') || {};
							userinfo.downloadSize = (userinfo.downloadSize || 0) + 1;
							uni.setStorageSync('userinfo', userinfo);
							uni.$emit('user-info-updated', userinfo);

							// 上传服务器
							let res = await apiWriteDownload({
								wallId
							});
							if (res.errCode != 0) throw res;

							uni.hideLoading();
						},
						fail: (err) => {
							uni.hideLoading();
							if (err.errMsg == 'saveImageToPhotosAlbum:fail cancel') {
								uni.showToast({
									title: '保存失败，请重新点击下载',
									icon: "none"
								});
								return;
							}
							uni.showModal({
								title: "授权提示",
								content: "需要授权保存相册",
								success: (res) => {
									if (res.confirm) {
										uni.openSetting();
									}
								}
							});
						}
					});
				},
				fail: (err) => {
					uni.hideLoading();
					uni.showToast({
						title: "获取图片信息失败",
						icon: "none"
					});
				}
			});
		} catch (err) {
			uni.hideLoading();
			uni.showToast({
				title: err.message || "下载失败",
				icon: "none"
			});
		}
		// #endif
	};

	onShareAppMessage((e) => {
		return {
			title: "每日颜选壁纸",
			path: "/pages/preview/preview?id=" + currentId.value + "&type=share"
		};
	});

	onShareTimeline(() => {
		return {
			title: "每日颜选壁纸",
			query: "id=" + currentId.value + "&type=share"
		};
	});

	function readImgsFun() {
		readImgs.value.push(
			currentIndex.value <= 0 ? classList.value.length - 1 : currentIndex.value - 1,
			currentIndex.value,
			currentIndex.value >= classList.value.length - 1 ? 0 : currentIndex.value + 1
		);
		readImgs.value = [...new Set(readImgs.value)];
	}
</script>

<style lang="scss" scoped>
	.preview {
		width: 100%;
		height: 100vh;
		position: relative;

		swiper {
			width: 100%;
			height: 100%;

			image {
				width: 100%;
				height: 100%;
			}
		}

		/* 套图预览遮罩层 */
		.album-mask {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background-color: rgba(0, 0, 0, 0.5);
			z-index: 1000;
			display: flex;
			justify-content: flex-end;
		}

		/* 套图预览面板 */
		.album-preview {
			position: relative;
			width: 220rpx;
			height: 100%;
			background: rgba(0, 0, 0, 0.85);
			display: flex;
			flex-direction: column;
			padding: 30rpx 0;
			box-sizing: border-box;
			box-shadow: -4rpx 0 20rpx rgba(0, 0, 0, 0.5);

			.album-list {
				width: 100%;
				padding: 0 20rpx;
				box-sizing: border-box;

				.album-item {
					width: 180rpx;
					height: 320rpx;
					margin-bottom: 25rpx;
					border-radius: 12rpx;
					overflow: hidden;
					position: relative;
					border: 4rpx solid transparent;
					opacity: 0.8;
					transition: all 0.3s ease;

					&.active {
						border-color: #ff3366;
						opacity: 1;
						transform: scale(1.03);
					}

					image {
						width: 100%;
						height: 100%;
					}
				}
			}
		}

		/* 新增：套图切换指示器 */
		.album-indicator {
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
			background: rgba(0, 0, 0, 0.6);
			color: white;
			padding: 16rpx 40rpx;
			border-radius: 50rpx;
			font-size: 30rpx;
			z-index: 100;
			opacity: 0;
			transition: all 0.3s ease;
			backdrop-filter: blur(10rpx);

			&.top {
				top: 100rpx;
				opacity: 1;
				animation: slideDown 0.3s ease;
			}

			&.bottom {
				bottom: 200rpx;
				opacity: 1;
				animation: slideUp 0.3s ease;
			}
		}

		@keyframes slideDown {
			0% {
				top: 50rpx;
				opacity: 0;
			}

			100% {
				top: 100rpx;
				opacity: 1;
			}
		}

		@keyframes slideUp {
			0% {
				bottom: 150rpx;
				opacity: 0;
			}

			100% {
				bottom: 200rpx;
				opacity: 1;
			}
		}

		.mask {
			&>view {
				position: absolute;
				left: 0;
				margin: auto;
				color: #fff;
				right: 0;
				width: fit-content;
			}

			.goBack {
				width: 38px;
				height: 38px;
				background: rgba(0, 0, 0, 0.5);
				left: 30rpx;
				margin-left: 0;
				border-radius: 100px;
				top: 0;
				backdrop-filter: blur(10rpx);
				border: 1rpx solid rgba(255, 255, 255, 0.3);
				display: flex;
				align-items: center;
				justify-content: center;
			}

			.count {
				top: 10vh;
				background: rgba(0, 0, 0, 0.3);
				font-size: 28rpx;
				border-radius: 40rpx;
				padding: 8rpx 28rpx;
				backdrop-filter: blur(10rpx);
			}

			.time {
				font-size: 140rpx;
				top: calc(10vh + 80rpx);
				font-weight: 100;
				line-height: 1em;
				text-shadow: 0 4rpx rgba(0, 0, 0, 0.3);
			}

			.date {
				font-size: 34rpx;
				top: calc(10vh + 230rpx);
				text-shadow: 0 2rpx rgba(0, 0, 0, 0.3);
			}

			.footer {
				background: rgba(255, 255, 255, 0.8);
				bottom: 10vh;
				width: 65vw;
				height: 120rpx;
				border-radius: 120rpx;
				color: #000;
				display: flex;
				justify-content: space-around;
				align-items: center;
				box-shadow: 0 2rpx 0 rgba(0, 0, 0, 0.1);
				backdrop-filter: blur(20rpx);

				.box {
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					padding: 2rpx 12rpx;

					.uni-icons {
						color: inherit;
					}

					.text {
						font-size: 26rpx;
						color: $text-font-color-2;
					}
				}
			}
		}

		.popHeader {
			display: flex;
			justify-content: space-between;
			align-items: center;

			.title {
				color: $text-font-color-2;
				font-size: 26rpx;
			}

			.close {
				padding: 6rpx;
			}
		}

		.infoPopup {
			background: #fff;
			padding: 30rpx;
			border-radius: 30rpx 30rpx 0 0;
			overflow: hidden;

			scroll-view {
				max-height: 60vh;

				.content {
					.row {
						display: flex;
						padding: 16rpx 0;
						font-size: 32rpx;
						line-height: 1.7em;

						.label {
							color: $text-font-color-3;
							width: 140rpx;
							text-align: right;
							font-size: 30rpx;
						}

						.value {
							flex: 1;
							width: 0;
						}

						.tabs {
							display: flex;
							flex-wrap: wrap;

							.tab {
								border: 1px solid $brand-theme-color;
								color: $brand-theme-color;
								font-size: 22rpx;
								padding: 10rpx 30rpx;
								border-radius: 40rpx;
								line-height: 1em;
								margin: 0 10rpx 10rpx 0;
							}
						}
					}

					.copyright {
						font-size: 28rpx;
						padding: 20rpx;
						background: #F6F6F6;
						color: #666;
						border-radius: 10rpx;
						margin: 20rpx 0;
						line-height: 1.6em;
					}

					.safe-area-inset-bottom {
						height: env(safe-area-inset-bottom);
					}
				}
			}
		}
	}
</style>