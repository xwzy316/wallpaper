import {request} from "@/utils/request.js"

export function apiGetBanner(){
	return request({
		url:"/api/homebanner/list"		
	})	
}

export function apiGetNotice(data={}){
	return request({
		url:"/api/news/list",
	})
}


export function apiGetClassify(type){
	return request({
		url:"/api/classify/"+type,
	})
}



export function apiGetClassList(data={}){
	return request({
		url:"/api/wallpaper/list",
		data
	})
}

export function apiGetClassListByImageId(data={}){
	return request({
		url:"/api/wallpaper/lbyid",
		data
	})
}

export function apiGetAlbum(data={}){
	return request({
		url:"/api/wallpaper/album",
		data
	})
}

export function apiSearchData(data={}){
	return request({
		url:"/api/wallpaper/search",
		data
	})
}


export function apiGetDayRandom(data={}){
	return request({
		url:"/api/wallpaper/random",
		data
	})
}


export function apiNoticeDetail(id){
	return request({
		url:"/api/news/detail/"+id,
	})
}

