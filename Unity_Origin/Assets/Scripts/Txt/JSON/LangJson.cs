using System.Collections.Generic;
using UnityEngine;
using Newtonsoft.Json;
using System.IO;

public class LangJson
{
    public static List<TxtBasic> GetTxtBasicList(string path)
    {
        return JsonConvert.DeserializeObject<List<TxtBasic>>(File.ReadAllText(Application.streamingAssetsPath + "/Languages/" + path));
    }

    public static LangInfo GetLangInfo(string path)
    {
        return JsonUtility.FromJson<LangInfo>(File.ReadAllText(Application.streamingAssetsPath + "/Languages/" + path));
    }
}
