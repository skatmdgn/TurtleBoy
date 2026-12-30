using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;
using System.IO;
using Newtonsoft.Json;

public class Setting : MonoBehaviour
{
    public static Setting set;

    public delegate void SetDel();
    public SetDel CngTxt = null;
    public SetDel DefaultTxt = null;
    public SetDel DefaultBt = null;

    [HideInInspector]
    public UserMapping um = new UserMapping();

    [HideInInspector]
    public List<LangInfo> lang = new List<LangInfo>();

    [HideInInspector]
    public List<TxtBasic> txt = new List<TxtBasic>();

    public List<AxisMapping> axis = new List<AxisMapping>();
    public List<KeyMapping> key = new List<KeyMapping>();

    private string axisPath;
    private string keyPath;
    private string umPath;
    private string[] langPath;

    [HideInInspector] public bool endMon = true;
    [HideInInspector] public bool onPause = false;

    #region Awake

    private void Awake()
    {
        if (set == null)
        {
            umPath = Application.streamingAssetsPath + "/Settings/user.dll";
            axisPath = Application.streamingAssetsPath + "/Settings/axis.dll";
            keyPath = Application.streamingAssetsPath + "/Settings/key.dll";

            FileInfo fi = new FileInfo(umPath);
            if (fi.Exists)
                um = JsonUtility.FromJson<UserMapping>(File.ReadAllText(umPath));
            else
                SaveUserSetting();

            fi = new FileInfo(axisPath);
            if (fi.Exists)
                axis = JsonConvert.DeserializeObject<List<AxisMapping>>(File.ReadAllText(axisPath));
            else
                SaveAxisSetting();

            fi = new FileInfo(keyPath);
            if (fi.Exists)
                key = JsonConvert.DeserializeObject<List<KeyMapping>>(File.ReadAllText(keyPath));
            else
                SaveKeySetting();

            string[] files = Directory.GetDirectories(Application.streamingAssetsPath + "/Languages");
            langPath = new string[files.Length];

            for (int i = 0; i < files.Length; ++i)
            {
                langPath[i] = Path.GetFileName(files[i]);
                lang.Add(LangJson.GetLangInfo(langPath[i] + "/info.json"));
            }

            SetLangPath(false);

            DontDestroyOnLoad(gameObject);
            set = this;

            if (SceneManager.GetActiveScene().buildIndex == 0)
                LoadScene(1);
        }
        else if (set != this)
        {
            if (set.CngTxt != null || set.DefaultTxt != null || set.DefaultBt != null)
            {
                set.CngTxt = null;
                set.DefaultTxt = null;
                set.DefaultBt = null;
            }

            Destroy(gameObject);
        }
    }

    #endregion

    public void LoadScene(int i)
    {
        SceneManager.LoadScene(i);
    }

    public void SetLangPath(bool notStart)
    {
        txt = LangJson.GetTxtBasicList(um.lang + "/text.json");

        if (notStart && CngTxt != null) CngTxt();
    }

    public string FindTxt(string id)
    {
        for (int i = 0; i < txt.Count; ++i)
        {
            if (txt[i].id == id)
                return txt[i].txt;
        }

        return string.Empty;
    }

    public void SaveUserSetting()
    {
        File.WriteAllText(umPath, JsonUtility.ToJson(um));
    }

    public int GetLangIndexName()
    {
        for (int i = 0; i < lang.Count; ++i)
        {
            if (lang[i].id == um.lang)
            {
                return i;
            }
        }
        return -1;
    }

    #region AxisSet

    public void SaveAxisSetting()
    {
        File.WriteAllText(axisPath, JsonConvert.SerializeObject(axis));
    }

    public int GetAxisIndexName(string name)
    {
        for (int i = 0; i < axis.Count; ++i)
        {
            if (axis[i].name == name)
            {
                return i;
            }
        }
        return -1;
    }

    public bool AlreadyAxis(string newAxis)
    {
        for (int i = 0; i < axis.Count; ++i)
        {
            if (axis[i].padAxis == newAxis)
                return true;
        }
        return false;
    }

    public void OverlapAxis(string lapAxis, string newAxis)
    {
        for (int i = 0; i < axis.Count; ++i)
        {
            if (axis[i].padAxis == lapAxis)
            {
                axis[i].padAxis = newAxis;
                return;
            }

        }
    }

    #endregion

    #region KeySet

    public void SaveKeySetting()
    {
        File.WriteAllText(keyPath, JsonConvert.SerializeObject(key));
    }

    public int GetKeyIndexName(string name)
    {
        for (int i = 0; i < key.Count; ++i)
        {
            if (key[i].name == name)
            {
                return i;
            }
        }
        return -1;
    }

    public bool AlreadyKey(KeyCode newKey)
    {
        for (int i = 0; i < axis.Count; ++i)
        {
            if (axis[i].miKey == newKey || axis[i].plKey == newKey)
                return true;
        }
        for (int i = 0; i < key.Count; ++i)
        {
            if (key[i].key == newKey)
                return true;
        }
        return false;
    }

    public bool AlreadyButton(KeyCode newKey)
    {
        for (int i = 0; i < key.Count; ++i)
        {
            if (key[i].bt == newKey)
                return true;
        }
        return false;
    }

    public void OverlapKey(KeyCode lapKey, KeyCode newKey)
    {
        for (int i = 0; i < axis.Count; ++i)
        {
            if (axis[i].miKey == lapKey)
            {
                axis[i].miKey = newKey;
                return;
            }
            else if (axis[i].plKey == lapKey)
            {
                axis[i].plKey = newKey;
                return;
            }

        }
        for (int i = 0; i < key.Count; ++i)
        {
            if (key[i].key == lapKey)
            {
                key[i].key = newKey;
                return;
            }
        }
    }

    public void OverlapButton(KeyCode lapKey, KeyCode newKey)
    {
        for (int i = 0; i < key.Count; ++i)
        {
            if (key[i].bt == lapKey)
            {
                key[i].bt = newKey;
                return;
            }
        }
    }

    #endregion
}
